/**
 * FairSeat — Global Shared Types
 */

// ─── Generic API response wrapper ───────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface ApiError {
  message: string;
  code: string;
  statusCode: number;
}

// ─── Navigation ──────────────────────────────────────────────────────────────

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Onboarding: undefined;
};

export type MainTabParamList = {
  Events: undefined;
  Market: undefined;
  Profile: undefined;
};

export type EventsStackParamList = {
  Discovery: undefined;
  VirtualQueue: { eventId: string };
  SeatSelection: { eventId: string; queueToken: string };
  Checkout: { eventId: string; seatNumbers: string[]; seatPrice: number }; 
  OrderConfirmation: { orderId: string };
  TicketDetail: { ticketId: string };
  Wallet: undefined;
};

export type MarketplaceStackParamList = {
  MarketplaceList: undefined;
  ResaleDetail: { listingId: string };
};

export type ProfileStackParamList = {
  ProfileHome: undefined;
  TicketDetail: { ticketId: string };
};

// ─── Common domain types ─────────────────────────────────────────────────────

export type DemandLevel = 'HIGH' | 'MEDIUM' | 'LOW';
export type SeatStatus = 'AVAILABLE' | 'UNAVAILABLE' | 'SELECTED' | 'HELD';
export type TicketStatus = 'ACTIVE' | 'USED' | 'EXPIRED' | 'LISTED';
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'FAILED' | 'REFUNDED';
export type QueueStatus = 'WAITING' | 'RELEASED' | 'NOT_IN_QUEUE';

export interface Venue {
  id: string;
  name: string;
  city: string;
  country: string;
  latitude?: number;
  longitude?: number;
}

export interface Event {
  id: string;
  title: string;
  subtitle: string;
  venue: Venue;
  date: string; // ISO 8601
  demand: DemandLevel;
  priceFrom: number;
  currency: string;
  imageUrl?: string;
}

export interface SeatCategory {
  id: string;
  name: string;
  price: number;
}

export interface Seat {
  id: string;
  row: string;
  number: number;
  categoryId: string;
  status: SeatStatus;
  price: number;
}

export interface Order {
  id: string;
  eventId: string;
  seatId: string;
  seat: Seat;
  event: Event;
  price: number;
  serviceFee: number;
  total: number;
  currency: string;
  status: OrderStatus;
  createdAt: string;
}

export interface Ticket {
  id: string;
  orderId: string;
  event: Event;
  seat: Seat;
  status: TicketStatus;
  qrToken: string;
  qrExpiresAt: string;
  isTransferable: boolean;
  createdAt: string;
}

export interface MarketplaceListing {
  id: string;
  ticket: Ticket;
  seller: PublicUser;
  retailPrice: number;
  resalePrice: number;
  currency: string;
  isVerified: boolean;
  fairCapEnforced: boolean;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  displayName: string;
  isVerified: boolean;
}

export interface UserProfile {
  id: string;
  phone: string;
  email?: string;
  displayName: string;
  isVerified: boolean;
  hardwareFingerprint: string;
  createdAt: string;
}

// ─── Enumerations ─────────────────────────────────────────────────────

export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED'
}