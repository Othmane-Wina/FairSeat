import { queueClient } from '../../../services/api/axios';

export interface QueueStatusResponseDTO {
  userId: string;
  gameId: number;
  position: number;
  status: 'WAITING' | 'RELEASED' | 'NOT_IN_QUEUE';
  admissionToken: string | null;
}

export interface QueueEntry {
  position: number;
  estimatedWaitSeconds: number;
  status: 'WAITING' | 'RELEASED' | 'NOT_IN_QUEUE';
  queueToken?: string;
  checks?: Partial<{
    deviceFingerprint: boolean;
    behaviouralAnalysis: boolean;
    rateLimit: boolean;
  }>;
}

const mapStatusToEntry = (dto: QueueStatusResponseDTO): QueueEntry => ({
  position: dto.position ?? 0,
  estimatedWaitSeconds: (dto.position ?? 0) * 5,
  status: dto.status,
  queueToken: dto.admissionToken ?? undefined,
});

const queueApi = {
  // POST http://<YOUR_IP>:8090/v1/queue/join
  joinQueue: async (eventId: string | number): Promise<QueueEntry> => {
    await queueClient.post<{ message: string }>('/join', {
      gameId: Number(eventId),
    });
    return queueApi.getQueueStatus(eventId);
  },

  // GET http://<YOUR_IP>:8090/v1/queue/status?gameId={eventId}
  getQueueStatus: async (eventId: string | number): Promise<QueueEntry> => {
    const response = await queueClient.get<QueueStatusResponseDTO>('/status', {
      params: { gameId: Number(eventId) },
    });
    return mapStatusToEntry(response.data);
  },

  // DELETE http://<YOUR_IP>:8090/v1/queue/clearance/consume?gameId={eventId}
  consumeClearance: async (eventId: string | number): Promise<void> => {
    await queueClient.delete('/clearance/consume', {
      params: { gameId: Number(eventId) },
    });
  },

  // POST http://<YOUR_IP>:8090/v1/queue/heartbeat?gameId={eventId}
  sendHeartbeat: async (eventId: string | number): Promise<void> => {
    await queueClient.post('/heartbeat', null, {
      params: { gameId: Number(eventId) },
    });
  },
};

export default queueApi;