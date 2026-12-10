package com.pfa.fairseatmarketplace.dto;

import jakarta.validation.constraints.NotBlank;

public record PurchaseRequestDTO(
        @NotBlank(message = "Idempotency key is required to prevent double-charging")
        String idempotencyKey
) {}