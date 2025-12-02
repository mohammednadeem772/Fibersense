import { Region } from 'react-native-maps';
import { MapControls } from '../interfaces/Map';

// Control position classes
export const getControlPositionClass = (controls?: MapControls) => {
  switch (controls?.position) {
    case 'top-left':
      return 'top-4 left-4';
    case 'bottom-right':
      return 'bottom-4 right-4';
    case 'bottom-left':
      return 'bottom-4 left-4';
    default: // top-right
      return 'top-4 right-4';
  }
};

// Calculate zoom level from region
export function calculateZoomLevel(region: Region): number {
  return Math.round(Math.log(360 / region.longitudeDelta) / Math.LN2);
}
