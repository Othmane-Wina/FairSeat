import { bookingClient } from '../../../services/api/axios';
import uuid from 'react-native-uuid';
import { BookingStatus } from '../../../types';

// 1. Strictly matching your Spring Boot BookingRequestDTO
export interface BookingRequestDTO {
  gameId: number;
  seatNumbers: string[];
  idempotencyKey: string;
}

// 2. Strictly matching your Spring Boot BookingResponseDTO
export interface BookingResponseDTO {
  id: number;
  userId: string;
  gameId: number;
  items: Array<{
    id: number;
    seatNumber: string;
    price: number;
  }>;
  totalAmount: number;
  status: BookingStatus;
  createdAt: string;
  expiresAt: string;
}

const checkoutApi = {
  reserveTickets: async (
    gameId: string | number,
    seatNumbers: string[]
  ): Promise<BookingResponseDTO> => {
    
    // 🛡️ THE IDEMPOTENCY KEY: Generated locally on the device!
    const idempotencyKey = uuid.v4() as string;

    const payload: BookingRequestDTO = {
      gameId: Number(gameId),
      seatNumbers,
      idempotencyKey,
    };

    // POST http://<YOUR_IP>:8090/v1/bookings/reserve (routed via Gateway)
    const response = await bookingClient.post<BookingResponseDTO>(
      '/reserve',
      payload
    );
    
    return response.data;
  },

  getOrder: async (orderId: string): Promise<BookingResponseDTO> => {
    // GET http://<YOUR_IP>:8090/v1/bookings/{id} (routed via Gateway)
    const response = await bookingClient.get<BookingResponseDTO>(`/${orderId}`);
    return response.data;
  },
};

export default checkoutApi;