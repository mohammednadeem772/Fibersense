import { LatLng } from 'react-native-maps';

export const sampleCoordinates = (coords: LatLng[], targetCount: number): LatLng[] => {
  if (coords.length <= targetCount) return coords;

  const result: LatLng[] = [];
  const interval = Math.floor(coords.length / targetCount);

  for (let i = 0; i < coords.length; i += interval) {
    result.push(coords[i]);
  }

  // Always include the last coordinate
  if (result[result.length - 1] !== coords[coords.length - 1]) {
    result.push(coords[coords.length - 1]);
  }

  return result;
};
