import { RingRoute } from './RingRoute';

export interface GPSInfo {
  completed: number;
  total: number;
}

export interface DistanceInfo {
  covered: number;
  total: number;
}

export interface Block {
  id: number;
  blockCode: string;
  name: string;
  dueDate?: string;
  gps?: GPSInfo;
  distance?: DistanceInfo;
  status: 'Assigned' | 'In Progress' | 'Completed' | 'Review' | 'Not Started';
  assignedDate: string;
  ringRoutes?: RingRoute[];
}

export interface DashboardStat {
  key: string; // unique key for the stat (used for React keys)
  label: string; // display label on the card
  value: number; // numeric value
  icon?: string; // optional icon name for the stat
  className?: string; // optional custom styling
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
}

export type DashboardData = DashboardStat[];
