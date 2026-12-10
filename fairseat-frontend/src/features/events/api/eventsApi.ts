import { discoveryClient } from '../../../services/api/axios';
import {
  type Event,
  type SeatCategory,
  type Seat,
} from '../../../types';

export interface StadiumDTO {
  id: number;
  name: string;
  city: string;
  totalCapacity: number;
}

export interface GameResponseDTO {
  id: number;
  title: string;
  description: string;
  eventDateTime: string;
  stadium: StadiumDTO;
  basePrice: number;
  status: 'SCHEDULED' | 'LIVE' | 'COMPLETED' | 'CANCELLED';
}

const mapGameToEvent = (game: GameResponseDTO): Event => ({
  id: String(game.id),
  title: game.title,
  subtitle: game.description,
  venue: {
    id: String(game.stadium.id),
    name: game.stadium.name,
    city: game.stadium.city,
    country: 'Morocco',
  },
  date: game.eventDateTime,
  demand: game.status === 'LIVE' ? 'HIGH' : game.status === 'SCHEDULED' ? 'MEDIUM' : 'LOW',
  priceFrom: Number(game.basePrice),
  currency: 'MAD',
});

export interface GetEventsParams {
  search?: string;
  page?: number;
  limit?: number;
}

const eventsApi = {
  // GET http://<YOUR_IP>:8090/v1/games/active
  getEvents: async (
    params: GetEventsParams = {},
  ): Promise<Event[]> => {
    const response = await discoveryClient.get<GameResponseDTO[]>('/active');
    const events = response.data.map(mapGameToEvent);
    if (!params.search) return events;
    const query = params.search.trim().toLowerCase();
    return events.filter(
      (e) =>
        e.title.toLowerCase().includes(query) ||
        e.subtitle.toLowerCase().includes(query) ||
        e.venue.name.toLowerCase().includes(query) ||
        e.venue.city.toLowerCase().includes(query),
    );
  },

  // GET http://<YOUR_IP>:8090/v1/games/{eventId}
  getEvent: async (eventId: string): Promise<Event> => {
    const response = await discoveryClient.get<GameResponseDTO>(`/${eventId}`);
    return mapGameToEvent(response.data);
  },

  // 3. MOCKED: The backend is missing this endpoint! 
  // Returning mock data so the Seat Selection screen doesn't crash during your test.
  getEventCategories: async (
    _eventId: string,
  ): Promise<SeatCategory[]> => {
    return [
      { id: 'cat-1', name: 'VIP', price: 150 },
      { id: 'cat-2', name: 'Standard', price: 55 },
    ];
  },

  // 4. MOCKED: The backend is missing this endpoint!
  getSeatsForCategory: async (
    _eventId: string,
    categoryId: string,
  ): Promise<Seat[]> => {
    const price = categoryId === 'cat-1' ? 150 : 55;
    return [
      { id: 'A1', row: 'A', number: 1, categoryId, status: 'AVAILABLE', price },
      { id: 'A2', row: 'A', number: 2, categoryId, status: 'AVAILABLE', price },
      { id: 'A3', row: 'A', number: 3, categoryId, status: 'AVAILABLE', price },
    ];
  },
};

export default eventsApi;