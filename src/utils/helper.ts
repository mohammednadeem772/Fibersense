import { PROGRESS_COLORS, STATUS_COLORS } from '../components/colors';
import { Block, RingRoute } from '../types';

export const getStatusColor = (
  status: Block['status'] | RingRoute['status'],
): string => {
  return STATUS_COLORS[status] || 'bg-gray-500';
};

export const getProgressColor = (status: Block['status']): string => {
  return PROGRESS_COLORS[status] || 'bg-gray-300';
};

export const calculateProgress = (completed: number, total: number): number => {
  return total > 0 ? (completed / total) * 100 : 0;
};

export const LOCATION_KEY = 'USER_LOCATION';
