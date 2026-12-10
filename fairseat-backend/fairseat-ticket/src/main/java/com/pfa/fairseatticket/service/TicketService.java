package com.pfa.fairseatticket.service;

import com.pfa.fairseatticket.domain.Ticket;
import com.pfa.fairseatticket.dto.TicketCodeResponseDTO;
import com.pfa.fairseatticket.dto.TicketDTO;
import com.pfa.fairseatticket.repository.TicketRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class TicketService {

    private final TicketRepository ticketRepository;
    private final TotpService totpService;

    // 1. Fetch entire wallet for a user
    @Transactional(readOnly = true)
    public List<TicketDTO> getUserTickets(String userId) {
        log.info("Fetching ticket wallet for user [{}]", userId);
        return ticketRepository.findByUserId(userId).stream()
                .map(this::mapToDTO)
                .toList();
    }

    // 2. Fetch a specific ticket and verify ownership
    @Transactional(readOnly = true)
    public TicketDTO getTicketById(UUID ticketId, String userId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new IllegalArgumentException("Ticket not found for ID: " + ticketId));

        validateOwnership(ticket, userId);
        return mapToDTO(ticket);
    }

    // 3. Generate cryptographic payload for the rotating QR code
    @Transactional(readOnly = true)
    public TicketCodeResponseDTO generateSecurePayload(UUID ticketId, String userId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new IllegalArgumentException("Ticket not found for ID: " + ticketId));

        validateOwnership(ticket, userId);

        String liveTotpCode = totpService.generateTotp(ticket.getTicketSecret());
        long expiresInSeconds = 15 - ((System.currentTimeMillis() / 1000) % 15);

        return new TicketCodeResponseDTO(
                ticket.getId(),
                ticket.getGameId(),
                ticket.getStatus(),
                liveTotpCode,
                expiresInSeconds
        );
    }

    // 🛡️ Internal Security Guardrail
    private void validateOwnership(Ticket ticket, String userId) {
        if (!ticket.getUserId().equals(userId)) {
            log.warn("🚨 Security Alert: User [{}] attempted to access ticket [{}] owned by [{}]",
                    userId, ticket.getId(), ticket.getUserId());
            throw new SecurityException("Access Denied: You do not own this ticket.");
        }
    }

    // 💡 Internal DTO Mapper
    private TicketDTO mapToDTO(Ticket ticket) {
        return new TicketDTO(
                ticket.getId(),
                ticket.getBookingId(),
                ticket.getUserId(),
                ticket.getGameId(),
                ticket.getStatus(),
                ticket.getTicketSecret(),
                ticket.getCreatedAt()
        );
    }
}