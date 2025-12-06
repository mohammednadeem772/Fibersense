import { NavigationProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';

export interface User {
  email: string;
  firstName: string;
  id: number;
  lastLoginAt: string;
  lastName: string;
  phone: string;
  role?: Role;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  username: string;
  type?: 'Surveyor' | 'Supervisor' | 'Admin';
}

export interface Role {
  id: number;
  name: string;
  displayName: string;
  canSurvey: boolean;
  canVerify: boolean;
  canApprove: boolean;
  canAssign: boolean;
}

export interface Block {
  id: number;
  name: string;
  dueDate: string;
  gps: { completed: number; total: number };
  distance: { covered: number; total: number };
  status: 'In Progress' | 'Not Started' | 'Completed' | 'Assigned' | 'Review';
  // The main block object needs the ring routes attached
  ringRoutes?: RingRoute[];
}

export interface RingRoute {
  id: number;
  name: string;
  status: 'In Progress' | 'Not Started' | 'Completed';
  totalGPs: number;
  totalDistance: number;
  distanceCovered: number;
  images?: number;
  videos?: number;
  boq?: number;
  startDateTime?: string;
  endDateTime?: string;
  color?: string;
  coords?: Coordinates[];
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Ring {
  id: number;
  name: string;
  blockId: string;
  gps: { completed: number; total: number };
  distance: { covered: number; total: number };
  images: number;
  videos: number;
  boq: number;
  status: 'In Progress' | 'Completed' | 'Not Started';
  startDateTime?: string;
  endDateTime?: string;
}

export interface Location {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: string;
}

export interface Surveyor {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: string;
}

export interface BOQItem {
  id: number;
  description: string;
  quantity: number;
  unit: string;
  template?: string;
}

export interface NavigationProps {
  navigation: NavigationProp<RootStackParamList>;
  route?: any;
}
