import axios from 'axios';
import { identityClient } from '../../../services/api/axios';
import { tokenStorage } from '../../../services/storage/tokenStorage';
import { type UserProfile } from '../../../types';

// Matches your backend VerifyPhoneRequest DTO
export interface SendOtpRequest {
  phone: string;
}

// Matches your backend ConfirmOtpRequest DTO (removed deviceFingerprint)
export interface VerifyOtpRequest {
  phone: string;
  otp: string;
}

// Matches AuthTokenResponse from your Spring Boot backend
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user?: UserProfile; // Optional depending on if your backend returns this!
}

const authApi = {
  // 🔗 Maps to @PostMapping("/verify")
 sendOtp: async (data: SendOtpRequest): Promise<{ message: string }> => {
    try {
      const response = await identityClient.post<{ message: string }>('/verify', data);
      return response.data;
    } catch (error: unknown) {
      // 🚨 ADD THESE LOGS to see exactly what is failing
      console.error("❌ NETWORK ERROR DETAILS:");
      if (axios.isAxiosError(error)) {
        console.error("Message:", error.message);
        console.error("Base URL:", error.config?.baseURL);
        console.error("Full URL Attempted:", (error.config?.baseURL ?? '') + (error.config?.url ?? ''));
      } else if (error instanceof Error) {
        console.error("Message:", error.message);
      }
      throw error;
    }
  },

  // 🔗 Maps to @PostMapping("/confirm-otp")
  verifyOtp: async (data: VerifyOtpRequest): Promise<AuthTokens> => {
    const response = await identityClient.post<AuthTokens>(
      '/confirm-otp',
      data,
    );

    // Grab tokens directly from the response (no weird .data.data wrapper!)
    const { accessToken, refreshToken } = response.data;
    
    if (accessToken && refreshToken) {
      await tokenStorage.setTokens(accessToken, refreshToken);
    }

    return response.data;
  },

  // ⚠️ NOTE: These last two endpoints were not in your teammate's code snippet. 
  // We will leave them pointing to the identity service, but remind your teammate to build them!
  logout: async (): Promise<void> => {
    try {
      await identityClient.post('/logout'); // Assuming teammate adds a /logout to invalidate tokens
    } catch (e) {
      console.warn("Backend logout endpoint might not exist yet. Clearing local tokens anyway.");
    } finally {
      await tokenStorage.clearTokens();
    }
  },

  me: async (): Promise<UserProfile> => {
    const response = await identityClient.get<UserProfile>('/me'); // Assuming teammate adds a /me to fetch user details
    return response.data;
  },
};

export default authApi;