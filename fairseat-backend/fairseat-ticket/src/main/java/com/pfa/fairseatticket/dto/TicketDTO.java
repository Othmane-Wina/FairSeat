package com.pfa.fairseatticket.dto;

import com.pfa.fairseatticket.domain.TicketStatus;

import java.time.LocalDateTime;
import java.util.UUID;

public record TicketDTO(
        UUID id,
        Long bookingId,
        String userId,
        Long gameId,
        TicketStatus status,
        String qrSecret, // Mapped from ticketSecret
        LocalDateTime createdAt
) {}