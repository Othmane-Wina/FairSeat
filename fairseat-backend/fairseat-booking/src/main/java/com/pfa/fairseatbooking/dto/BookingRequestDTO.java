package com.pfa.fairseatbooking.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record BookingRequestDTO(
        @NotNull(message = "Game ID is required") Long gameId,
        @NotEmpty(message = "At least one seat must be selected") List<String> seatNumbers,
        @NotNull(message = "Idempotency key is required") String idempotencyKey
) {}