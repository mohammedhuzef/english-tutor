import { useCallback, useEffect, useState } from 'react';

export function useSessionTimer(isRunning: boolean, isPaused: boolean) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!isRunning || isPaused) return;
    const id = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning, isPaused]);

  const resetTimer = useCallback(() => {
    setElapsedSeconds(0);
  }, []);

  return { elapsedSeconds, resetTimer };
}

export function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
