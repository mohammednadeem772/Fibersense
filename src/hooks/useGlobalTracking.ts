// hooks/useGlobalTracking.ts
import { useState, useRef } from 'react';

interface TrackingSession {
  routeId: number;
  isActive: boolean;
  startTime: number;
}

export const useGlobalTracking = () => {
  const [activeSessions, setActiveSessions] = useState<TrackingSession[]>([]);
  const sessionsRef = useRef<TrackingSession[]>([]);

  const startSession = (routeId: number) => {
    const newSession: TrackingSession = {
      routeId,
      isActive: true,
      startTime: Date.now(),
    };

    sessionsRef.current = [...sessionsRef.current, newSession];
    setActiveSessions(sessionsRef.current);

    console.log(`🌍 Started tracking session: ${routeId}`);
  };

  const stopSession = (routeId: number) => {
    sessionsRef.current = sessionsRef.current.filter(
      session => session.routeId !== routeId,
    );
    setActiveSessions(sessionsRef.current);

    console.log(`🌍 Stopped tracking session: ${routeId}`);
  };

  const isSessionActive = (routeId: number) => {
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
