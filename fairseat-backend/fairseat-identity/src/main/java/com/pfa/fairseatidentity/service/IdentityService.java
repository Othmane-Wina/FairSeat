package com.pfa.fairseatidentity.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class IdentityService {

    private final RedisTemplate<String, String> redisTemplate;
    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${keycloak.token-uri}")
    private String keycloakTokenUri;

    @Value("${keycloak.client-id}")
    private String clientId;

    @Value("${keycloak.client-secret}")
    private String clientSecret;

    @Value("${keycloak.mock-password}")
    private String keycloakMockPassword;

    @Value("${keycloak.admin-username:admin}")
    private String keycloakAdminUsername;

    @Value("${keycloak.admin-password:}")
    private String keycloakAdminPassword;

    // ÉTAPE 1 : Génère et stocke l'OTP dans Redis avec TTL 5 minutes
    public void sendOtp(String phone) {
        String otp = String.format("%06d", secureRandom.nextInt(1_000_000));
        redisTemplate.opsForValue().set("otp::" + phone, otp, Duration.ofMinutes(5));
        // En dev : on log l'OTP complet pour pouvoir le tester
        log.info(">>> DEV ONLY — OTP for {} : {}", phone, otp);
    }

    // ÉTAPE 2 : Vérifie l'OTP et retourne un JWT Keycloak
    public AuthTokenResponse confirmOtp(String phone, String otp) {
        String stored = redisTemplate.opsForValue().get("otp::" + phone);

        if (stored == null) {
            throw new ResponseStatusException(HttpStatus.GONE,
                    "OTP expired or never requested for this number");
        }
        if (!stored.equals(otp)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "Invalid OTP — check the logs for the correct code");
        }

        log.info("OTP validated for {}. Requesting Keycloak token...", phone);
        AuthTokenResponse tokens = getKeycloakToken(phone);

        // Supprimer l'OTP seulement après obtention du token
        redisTemplate.delete("otp::" + phone);
        return tokens;
    }

    // Appelle Keycloak pour obtenir un JWT signé
    private AuthTokenResponse getKeycloakToken(String phone) {
        RestTemplate rest = new RestTemplate();
        try {
            return requestToken(rest, phone);
        } catch (HttpClientErrorException e) {
            if (keycloakAdminPassword != null && !keycloakAdminPassword.isBlank()) {
                log.warn("Keycloak token request failed ({}). Bootstrapping realm/client/user for {}...", e.getStatusCode(), phone);
                ensureKeycloakProvisioned(rest, phone);
                return requestToken(rest, phone);
            }
            throw e;
        }
    }

    private AuthTokenResponse requestToken(RestTemplate rest, String phone) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
        body.add("grant_type", "password");
        body.add("client_id", clientId);
        body.add("client_secret", clientSecret);
        body.add("username", phone);
        body.add("password", keycloakMockPassword);

        Map response = rest.postForObject(
                keycloakTokenUri,
                new HttpEntity<>(body, headers),
                Map.class
        );

        if (response == null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Keycloak returned no response — is it running on port 8080?");
        }

        return new AuthTokenResponse(
                (String) response.get("access_token"),
                (String) response.get("refresh_token"),
                (Integer) response.get("expires_in")
        );
    }

    private void ensureKeycloakProvisioned(RestTemplate rest, String phone) {
        String baseUrl = keycloakTokenUri.substring(0, keycloakTokenUri.indexOf("/realms/"));

        HttpHeaders formHeaders = new HttpHeaders();
        formHeaders.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
        MultiValueMap<String, String> adminBody = new LinkedMultiValueMap<>();
        adminBody.add("grant_type", "password");
        adminBody.add("client_id", "admin-cli");
        adminBody.add("username", keycloakAdminUsername);
        adminBody.add("password", keycloakAdminPassword);

        Map adminTokenRes = rest.postForObject(
                baseUrl + "/realms/master/protocol/openid-connect/token",
                new HttpEntity<>(adminBody, formHeaders),
                Map.class
        );
        if (adminTokenRes == null || adminTokenRes.get("access_token") == null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Failed to authenticate with Keycloak Admin API");
        }

        HttpHeaders adminHeaders = new HttpHeaders();
        adminHeaders.setContentType(MediaType.APPLICATION_JSON);
        adminHeaders.setBearerAuth((String) adminTokenRes.get("access_token"));

        postIgnoreConflict(rest, baseUrl + "/admin/realms", Map.of(
                "realm", "fairseat",
                "enabled", true
        ), adminHeaders);

        postIgnoreConflict(rest, baseUrl + "/admin/realms/fairseat/clients", Map.of(
                "clientId", clientId,
                "secret", clientSecret,
                "enabled", true,
                "publicClient", false,
                "directAccessGrantsEnabled", true,
                "serviceAccountsEnabled", true
        ), adminHeaders);

        postIgnoreConflict(rest, baseUrl + "/admin/realms/fairseat/users", Map.of(
                "username", phone,
                "enabled", true,
                "emailVerified", true,
                "firstName", "FairSeat",
                "lastName", "User",
                "email", phone.replaceAll("[^a-zA-Z0-9]", "") + "@fairseat.local",
                "credentials", List.of(Map.of(
                        "type", "password",
                        "value", keycloakMockPassword,
                        "temporary", false
                ))
        ), adminHeaders);
    }

    private void postIgnoreConflict(RestTemplate rest, String url, Object payload, HttpHeaders headers) {
        try {
            rest.postForEntity(url, new HttpEntity<>(payload, headers), Void.class);
        } catch (HttpClientErrorException.Conflict ignored) {
            // Resource already exists
        }
    }

    // ÉTAPE 3 : Rafraîchir le token via Keycloak
    public AuthTokenResponse refreshTokens(String refreshToken) {
        RestTemplate rest = new RestTemplate();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
        body.add("grant_type", "refresh_token");
        body.add("client_id", clientId);
        body.add("client_secret", clientSecret);
        body.add("refresh_token", refreshToken);

        try {
            Map response = rest.postForObject(
                    keycloakTokenUri,
                    new HttpEntity<>(body, headers),
                    Map.class
            );

            if (response == null) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                        "Keycloak returned no response during token refresh");
            }

            return new AuthTokenResponse(
                    (String) response.get("access_token"),
                    (String) response.get("refresh_token"),
                    (Integer) response.get("expires_in")
            );
        } catch (Exception e) {
            log.error("Failed to refresh token with Keycloak", e);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "Invalid or expired refresh token. User must log in again.");
        }
    }
}