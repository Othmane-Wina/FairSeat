import { identityClient as httpClient } from '../../../services/api/axios';
import {
  type ApiResponse,
  type UserProfile,
  type Ticket,
} from '../../../types';

const profileApi = {
  getProfile: async (): Promise<ApiResponse<UserProfile>> => {
    const response = await httpClient.get<ApiResponse<UserProfile>>('/profile');
    return response.data;
  },

  updateProfile: async (
    updates: Partial<Pick<UserProfile, 'displayName' | 'email'>>,
  ): Promise<ApiResponse<UserProfile>> => {
    const response = await httpClient.patch<ApiResponse<UserProfile>>(
      '/profile',
      updates,
    );
    return response.data;
  },

  getTickets: async (): Promise<ApiResponse<Ticket[]>> => {
    const response = await httpClient.get<ApiResponse<Ticket[]>>(
      '/profile/tickets',
    );
    return response.data;
  },

  getTicket: async (ticketId: string): Promise<ApiResponse<Ticket>> => {
    const response = await httpClient.get<ApiResponse<Ticket>>(
      `/profile/tickets/${ticketId}`,
    );
    return response.data;
  },

  refreshQrToken: async (
    ticketId: string,
  ): Promise<ApiResponse<{ qrToken: string; expiresAt: string }>> => {
    const response = await httpClient.post<
      ApiResponse<{ qrToken: string; expiresAt: string }>
    >(`/profile/tickets/${ticketId}/refresh-qr`);
    return response.data;
  },
};

export default profileApi;
