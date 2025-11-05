// hooks/useGlobalTracking.ts
import { useState, useRef } from 'react';

interface TrackingSession {
  routeId: string;
  isActive: boolean;
  startTime: number;
}

export const useGlobalTracking = () => {
  const [activeSessions, setActiveSessions] = useState<TrackingSession[]>([]);
  const sessionsRef = useRef<TrackingSession[]>([]);

  const startSession = (routeId: string) => {
    const newSession: TrackingSession = {
      routeId,
      isActive: true,
      startTime: Date.now(),
    };

    sessionsRef.current = [...sessionsRef.current, newSession];
    setActiveSessions(sessionsRef.current);

    console.log(`🌍 Started tracking session: ${routeId}`);
  };

  const stopSession = (routeId: string) => {
    sessionsRef.current = sessionsRef.current.filter(
      session => session.routeId !== routeId,
    );
    setActiveSessions(sessionsRef.current);

    console.log(`🌍 Stopped tracking session: ${routeId}`);
  };

  const isSessionActive = (routeId: string) => {
    return sessionsRef.current.some(
      session => session.routeId === routeId && session.isActive,
    );
  };

  return {
    activeSessions,
    startSession,
    stopSession,
    isSessionActive,
  };
};
