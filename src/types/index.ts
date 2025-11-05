export interface User {
  id: string;
  name: string;
  email: string;
  type: 'Surveyor' | 'Supervisor' | 'Admin';
  phone?: string;
}

export interface Block {
  id: string;
  name: string;
  dueDate: string;
  gps: { completed: number; total: number };
  distance: { covered: number; total: number };
  status: 'In Progress' | 'Not Started' | 'Completed'|'Assigned'|'Review';
  // The main block object needs the ring routes attached
  ringRoutes?: RingRoute[];
}

export interface RingRoute {
  id: string;
  name: string;
  status: 'In Progress' | 'Not Started' | 'Completed';
  totalGPs: number;
  totalDistance: number;
  distanceCovered: number;
  images?: number;
  videos?: number;
  boq?: number;
  startDateTime?:string;
  endDateTime?:string;
  color?:string,
  coords?:Coordinates[]
}

export interface Coordinates {
  latitude: number
  longitude: number
}

export interface Ring {
  id: string;
  name: string;
  blockId: string;
  gps: { completed: number; total: number };
  distance: { covered: number; total: number };
  images: number;
  videos: number;
  boq: number;
  status: 'In Progress' | 'Completed' | 'Not Started';
  startDateTime?:string;
  endDateTime?:string;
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
  id: string;
  description: string;
  quantity: number;
  unit: string;
  template?: string;
}

export interface NavigationProps {
  navigation: any;
  route?: any;
}

