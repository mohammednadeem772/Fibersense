import { Coordinate } from './Surveyor';

export interface SubRing {
  id: number;
  name: string;
  ringId: string;
  ringLevel: number;
  status: string;
}

export interface RingRoute {
  id: number;
  name: string;
  ringId?: string;
  ringGroupId?: string;
  ringSequence?: number;
  totalRingsInGroup?: number;
  isMainRing?: boolean;
  ringLevel?: number;
  blockId?: number;
  blockCode?: string;
  blockName?: string;
  status?: 'Assigned' | 'Not Started' | 'In Progress' | 'Completed' | 'Review';
  totalGPs?: number;
  totalDistance?: number;
  distanceCovered?: number;
  images?: number;
  videos?: number;
  boq?: number;
  color?: string;
  coords: Coordinate[];
  subRings?: SubRing[];
  // Optional
  startDate?: string;
  lastUpdated?: string;
  gps?: { completed: number; total: number };
  distance?: { covered: number; total: number };
}
