import { create } from 'zustand';
import { type QueueStatus } from '../../../types';

interface QueueState {
  position: number | null;
  estimatedWaitSeconds: number | null;
  status: QueueStatus | null;
  queueToken: string | null;
  eventId: string | null;
  heartbeatActive: boolean;
  checks: {
    deviceFingerprint: boolean;
    behaviouralAnalysis: boolean;
    rateLimit: boolean;
  };

  setQueueEntry: (params: {
    position: number;
    estimatedWaitSeconds: number;
    status: QueueStatus;
    queueToken: string;
    eventId: string;
  }) => void;
  updatePosition: (position: number, estimatedWaitSeconds: number) => void;
  setAdmitted: (queueToken: string) => void;
  setHeartbeatActive: (value: boolean) => void;
  updateChecks: (checks: Partial<QueueState['checks']>) => void;
  clearQueue: () => void;
}

export const useQueueStore = create<QueueState>((set) => ({
  position: null,
  estimatedWaitSeconds: null,
  status: null,
  queueToken: null,
  eventId: null,
  heartbeatActive: false,
  checks: {
    deviceFingerprint: false,
    behaviouralAnalysis: false,
    rateLimit: false,
  },

  setQueueEntry: ({ position, estimatedWaitSeconds, status, queueToken, eventId }) =>
    set({ position, estimatedWaitSeconds, status, queueToken, eventId }),

  updatePosition: (position, estimatedWaitSeconds) =>
    set({ position, estimatedWaitSeconds }),

  setAdmitted: (queueToken) =>
    set({ status: 'RELEASED', queueToken }),

  setHeartbeatActive: (value) => set({ heartbeatActive: value }),

  updateChecks: (checks) =>
    set((state) => ({ checks: { ...state.checks, ...checks } })),

  clearQueue: () =>
    set({
      position: null,
      estimatedWaitSeconds: null,
      status: null,
      queueToken: null,
      eventId: null,
      heartbeatActive: false,
      checks: { deviceFingerprint: false, behaviouralAnalysis: false, rateLimit: false },
    }),
}));
