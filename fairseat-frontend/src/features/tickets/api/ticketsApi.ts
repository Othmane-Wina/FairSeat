import { ticketClient } from '../../../services/api/axios';

export interface TicketDTO {
  id: string;
  bookingId: number; 
  userId: string;
  gameId: number;
  status: 'ACTIVE' | 'SCANNED' | 'REVOKED' | 'RESALE_LOCKED';
  qrSecret: string; 
  createdAt: string;
}

// Matches backend TicketCodeResponseDTO
export interface TicketCodeResponseDTO {
  ticketId: string;
  gameId: number;
  status: TicketDTO['status'];
  liveCode: string;
  expiresInSeconds: number;
}

const ticketsApi = {
  // Fetch all tickets for the user's wallet
  getUserTickets: async (): Promise<TicketDTO[]> => {
    // GET http://<YOUR_IP>:8090/v1/tickets
    const response = await ticketClient.get<TicketDTO[]>('');
    return response.data;
  },

  // Fetch a single ticket's details
  getTicketById: async (ticketId: string): Promise<TicketDTO> => {
    // GET http://<YOUR_IP>:8090/v1/tickets/{ticketId}
    const response = await ticketClient.get<TicketDTO>(`/${ticketId}`);
    return response.data;
  },

  // ⬅️ NEW: Fetch the secure payload for the rotating QR Code
  getSecureTicketCode: async (ticketId: string): Promise<TicketCodeResponseDTO> => {
    // GET http://<YOUR_IP>:8090/v1/tickets/{ticketId}/secure-code
    const response = await ticketClient.get<TicketCodeResponseDTO>(`/${ticketId}/secure-code`);
    return response.data;
  }
};

export default ticketsApi;