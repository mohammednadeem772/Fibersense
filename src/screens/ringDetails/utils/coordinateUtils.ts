// utils/coordinateUtils.ts
export const sampleCoordinates = (
  coords: any[],
  maxPoints: number = 500,
): any[] => {
  if (coords.length <= maxPoints) return coords;

  const step = Math.ceil(coords.length / maxPoints);
  const sampled: any[] = [];

  for (let i = 0; i < coords.length; i += step) {
    sampled.push(coords[i]);
  }

  return sampled;
};

export const simplifyCoordinates = (
  coords: any[],
  tolerance: number = 0.0001,
): any[] => {
  // Simple distance-based simplification
  if (coords.length <= 1000) return coords;

  const simplified = [coords[0]];
  let lastAdded = coords[0];

  for (let i = 1; i < coords.length - 1; i++) {
    const current = coords[i];
    const distance = Math.sqrt(
      Math.pow(current.latitude - lastAdded.latitude, 2) +
        Math.pow(current.longitude - lastAdded.longitude, 2),
    );

    if (distance > tolerance) {
      simplified.push(current);
      lastAdded = current;
    }
  }

  simplified.push(coords[coords.length - 1]);
  return simplified;
};
