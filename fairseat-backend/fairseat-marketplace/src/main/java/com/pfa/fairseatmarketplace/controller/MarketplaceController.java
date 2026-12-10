package com.pfa.fairseatmarketplace.controller;

import com.pfa.fairseatmarketplace.dto.CreateListingRequestDTO;
import com.pfa.fairseatmarketplace.dto.PurchaseRequestDTO;
import com.pfa.fairseatmarketplace.dto.ResaleListingResponseDTO;
import com.pfa.fairseatmarketplace.service.MarketplaceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/v1/marketplace")
@RequiredArgsConstructor
public class MarketplaceController {

    private final MarketplaceService marketplaceService;

    // 1. CREATE LISTING
    @PostMapping("/listings")
    public ResponseEntity<ResaleListingResponseDTO> createResaleListing(
            @RequestHeader("X-User-Id") String sellerId,
            @Valid @RequestBody CreateListingRequestDTO request) {

        ResaleListingResponseDTO response = marketplaceService.createListing(
                request.ticketId(),
                sellerId,
                request.gameId(),
                request.price()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // 2. GET ALL LISTINGS (With optional filters)
    @GetMapping("/listings")
    public ResponseEntity<List<ResaleListingResponseDTO>> getListings(
            @RequestParam(required = false) Long gameId,
            @RequestParam(defaultValue = "AVAILABLE") String status) {

        List<ResaleListingResponseDTO> listings = marketplaceService.getAvailableListings(gameId, status);
        return ResponseEntity.ok(listings);
    }

    // 3. GET SINGLE LISTING
    @GetMapping("/listings/{listingId}")
    public ResponseEntity<ResaleListingResponseDTO> getListing(
            @PathVariable UUID listingId) {

        ResaleListingResponseDTO listing = marketplaceService.getListingById(listingId);
        return ResponseEntity.ok(listing);
    }

    // 4. CANCEL LISTING
    @DeleteMapping("/listings/{listingId}")
    public ResponseEntity<Void> cancelListing(
            @PathVariable UUID listingId,
            @RequestHeader("X-User-Id") String sellerId) {

        // The service MUST verify that the sellerId actually owns this listing!
        marketplaceService.cancelListing(listingId, sellerId);
        return ResponseEntity.noContent().build();
    }

    // 5. PURCHASE LISTING (Renamed from fast-track to match frontend!)
    @PostMapping("/listings/{listingId}/purchase")
    public ResponseEntity<Map<String, String>> executePurchase(
            @PathVariable UUID listingId,
            @RequestHeader("X-User-Id") String buyerId,
            @Valid @RequestBody PurchaseRequestDTO request) {

        // The service processes the purchase and returns the newly generated ticket ID for the buyer
        String newTicketId = marketplaceService.executePurchase(listingId, buyerId, request.idempotencyKey());

        // Return exactly what the frontend marketplaceApi.ts is expecting!
        return ResponseEntity.ok(Map.of("newTicketId", newTicketId));
    }
}