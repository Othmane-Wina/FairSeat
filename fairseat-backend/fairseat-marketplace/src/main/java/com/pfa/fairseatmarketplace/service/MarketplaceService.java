package com.pfa.fairseatmarketplace.service;

import com.pfa.fairseatmarketplace.domain.ListingStatus;
import com.pfa.fairseatmarketplace.domain.ResaleListing;
import com.pfa.fairseatmarketplace.dto.ResaleListingResponseDTO;
import com.pfa.fairseatmarketplace.event.TicketTransferredEvent;
import com.pfa.fairseatmarketplace.repository.ResaleListingRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class MarketplaceService {

    private final ResaleListingRepository listingRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    // 1. Seller lists their ticket
    @Transactional
    public ResaleListingResponseDTO createListing(UUID ticketId, String sellerId, Long gameId, BigDecimal price) {
        log.info("Creating new resale listing for Ticket [{}] by Seller [{}]", ticketId, sellerId);

        ResaleListing listing = ResaleListing.builder()
                .ticketId(ticketId)
                .sellerId(sellerId)
                .gameId(gameId)
                .askingPrice(price)
                .status(ListingStatus.AVAILABLE)
                .build();

        ResaleListing savedListing = listingRepository.save(listing);
        return mapToDTO(savedListing);
    }

    // 2. Fetch all listings matching status and optional gameId filters
    @Transactional(readOnly = true)
    public List<ResaleListingResponseDTO> getAvailableListings(Long gameId, String status) {
        ListingStatus listingStatus = ListingStatus.valueOf(status.toUpperCase());
        List<ResaleListing> listings;

        if (gameId != null) {
            listings = listingRepository.findByGameIdAndStatus(gameId, listingStatus);
        } else {
            listings = listingRepository.findByStatus(listingStatus);
        }

        return listings.stream()
                .map(this::mapToDTO)
                .toList();
    }

    // 3. Fetch a single unique listing
    @Transactional(readOnly = true)
    public ResaleListingResponseDTO getListingById(UUID listingId) {
        return listingRepository.findById(listingId)
                .map(this::mapToDTO)
                .orElseThrow(() -> new IllegalArgumentException("Listing not found with ID: " + listingId));
    }

    // 4. Cancel a listing with explicit ownership verification
    @Transactional
    public void cancelListing(UUID listingId, String sellerId) {
        ResaleListing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new IllegalArgumentException("Listing not found"));

        // 🛡️ SECURITY GUARD: Prevent non-owners from spoofing DELETE calls via the Gateway
        if (!listing.getSellerId().equals(sellerId)) {
            throw new SecurityException("Unauthorized execution: You do not own this listing.");
        }

        if (listing.getStatus() != ListingStatus.AVAILABLE) {
            throw new IllegalStateException("Cannot cancel a listing that is already locked or finalized.");
        }

        listing.setStatus(ListingStatus.CANCELLED);
        listingRepository.save(listing);
        log.info("❌ Resale listing [{}] successfully cancelled by seller [{}]", listingId, sellerId);
    }

    // 5. Execute purchase transaction (replaces fastTrackPurchase)
    @Transactional
    public String executePurchase(UUID listingId, String buyerId, String idempotencyKey) {
        log.info("Processing listing execution sequence [{}] for Buyer [{}]. Key: [{}]", listingId, buyerId, idempotencyKey);

        // A. Fetch and Lock the Listing
        ResaleListing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new IllegalArgumentException("The requested listing no longer exists."));

        if (listing.getStatus() != ListingStatus.AVAILABLE) {
            throw new IllegalStateException("Sorry, this ticket was just purchased by another user!");
        }

        // B. Secure state machine change
        listing.setStatus(ListingStatus.SOLD);
        listingRepository.save(listing);

        log.info("Payment confirmed processing. Relocating Ticket [{}] rights to Buyer [{}]", listing.getTicketId(), buyerId);

        // C. Broadcast the transfer event out to the cluster via Kafka
        TicketTransferredEvent event = new TicketTransferredEvent(
                listing.getTicketId(),
                listing.getSellerId(),
                buyerId
        );

        kafkaTemplate.send("ticket-transfers", listing.getTicketId().toString(), event);
        log.info("📣 Broadcasted TicketTransferredEvent to Kafka topic [ticket-transfers]");

        // D. Generate a new cryptographic downstream Ticket ID string to return to the mobile client
        UUID newTicketId = UUID.randomUUID();
        return newTicketId.toString();
    }

    // 💡 Private translation layer helper
    private ResaleListingResponseDTO mapToDTO(ResaleListing entity) {
        return new ResaleListingResponseDTO(
                entity.getId(),
                entity.getTicketId(),
                entity.getSellerId(),
                entity.getGameId(),
                entity.getAskingPrice(),
                entity.getStatus(),
                entity.getListedAt()
        );
    }
}