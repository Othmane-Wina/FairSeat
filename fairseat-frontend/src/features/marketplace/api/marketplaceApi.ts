import { marketplaceClient } from '../../../services/api/axios';
import uuid from 'react-native-uuid';

// 1. Strictly match Spring Boot ResaleListingResponseDTO
export interface MarketplaceListingDTO {
  listingId: string;
  ticketId: string;
  sellerId: string;
  gameId: number;
  askingPrice: number;
  status: 'AVAILABLE' | 'LOCKED_FOR_CHECKOUT' | 'SOLD' | 'CANCELLED';
  listedAt: string;
}

export interface CreateListingRequest {
  ticketId: string;
  gameId: string;
  price: number;
}

const marketplaceApi = {
  // Fetch available listings (optionally filtered by gameId)
  getListings: async (gameId?: string | number): Promise<MarketplaceListingDTO[]> => {
    // GET http://<YOUR_IP>:8090/v1/marketplace/listings
    const response = await marketplaceClient.get<MarketplaceListingDTO[]>('/listings', {
      params: gameId ? { gameId: Number(gameId), status: 'AVAILABLE' } : { status: 'AVAILABLE' },
    });
    return response.data;
  },

  // Fetch a specific listing
  getListing: async (listingId: string): Promise<MarketplaceListingDTO> => {
    const response = await marketplaceClient.get<MarketplaceListingDTO>(`/listings/${listingId}`);
    return response.data;
  },

  // Create a new resale listing
  createListing: async (data: CreateListingRequest): Promise<MarketplaceListingDTO> => {
    const response = await marketplaceClient.post<MarketplaceListingDTO>('/listings', data);
    return response.data;
  },

  // Cancel an active listing
  cancelListing: async (listingId: string): Promise<void> => {
    // DELETE http://<YOUR_IP>:8090/v1/marketplace/listings/{id}
    await marketplaceClient.delete(`/listings/${listingId}`);
  },

  // Purchase a resale ticket (Distributed Transaction!)
  purchaseListing: async (listingId: string): Promise<{ newTicketId: string }> => {
    // 🛡️ THE IDEMPOTENCY KEY: Protects against network drops during purchase
    const idempotencyKey = uuid.v4() as string;

    // POST http://<YOUR_IP>:8090/v1/marketplace/listings/{id}/purchase
    const response = await marketplaceClient.post<{ newTicketId: string }>(
      `/listings/${listingId}/purchase`,
      { idempotencyKey }
    );
    return response.data;
  },
};

export default marketplaceApi;