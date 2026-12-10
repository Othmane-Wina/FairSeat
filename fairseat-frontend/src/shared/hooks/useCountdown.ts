import { useEffect, useRef, useState } from 'react';

interface UseCountdownOptions {
  /** Starting value in seconds */
  initialSeconds: number;
  /** Called when countdown reaches 0 */
  onExpire?: () => void;
  /** Auto-start immediately */
  autoStart?: boolean;
}

interface UseCountdownReturn {
  secondsLeft: number;
  isRunning: boolean;
  progress: number; // 1.0 → full, 0.0 → expired
  start: () => void;
  pause: () => void;
  reset: (newSeconds?: number) => void;
}

/**
 * Generic countdown timer hook.
 *
 * @example
 * const { secondsLeft, progress } = useCountdown({ initialSeconds: 30, onExpire: refreshQr });
 */
export function useCountdown({
  initialSeconds,
  onExpire,
  autoStart = true,
}: UseCountdownOptions): UseCountdownReturn {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(autoStart);
  const totalRef = useRef(initialSeconds);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = () => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    if (!isRunning) {
      clearTimer();
      return;
    }

    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearTimer();
          setIsRunning(false);
          onExpire?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return clearTimer;
  }, [isRunning, onExpire]);

  const start = () => setIsRunning(true);
  const pause = () => setIsRunning(false);

  const reset = (newSeconds?: number) => {
    clearTimer();
    const target = newSeconds ?? totalRef.current;
    totalRef.current = target;
    setSecondsLeft(target);
    setIsRunning(true);
  };

  return {
    secondsLeft,
    isRunning,
    progress: secondsLeft / totalRef.current,
    start,
    pause,
    reset,
  };
}
