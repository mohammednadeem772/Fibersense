// hooks/useProgressiveRouteLoading.ts
import { useState, useEffect } from 'react';

export const useProgressiveRouteLoading = (
  coords: any[],
  chunkSize: number = 500,
) => {
  const [visibleCoords, setVisibleCoords] = useState<any[]>([]);

  useEffect(() => {
    if (coords.length === 0) {
      setVisibleCoords([]);
      return;
    }

    // Reset when coords change
    setVisibleCoords([]);

    // Load first chunk immediately
    const firstChunk = coords.slice(0, chunkSize);
    setVisibleCoords(firstChunk);

    // Load remaining chunks progressively
    const totalChunks = Math.ceil(coords.length / chunkSize);
    const timeouts: ReturnType<typeof setTimeout>[] = [];

    for (let i = 1; i < totalChunks; i++) {
      const timeout = setTimeout(() => {
        const nextChunk = coords.slice(0, (i + 1) * chunkSize);
        setVisibleCoords(nextChunk);
      }, i * 100); // Stagger loading

      timeouts.push(timeout);
    }

    return () => timeouts.forEach(clearTimeout);
  }, [coords, chunkSize]);

  return visibleCoords;
};
