import { PROGRESS_COLORS, STATUS_COLORS } from '../components/colors';
import { Block, DashboardData, SurveyorAssignment } from '../interfaces';
import { RingRoute } from '../types';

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

export const getDashboardData = (assignments: Partial<SurveyorAssignment>) => {
  const statsArray: DashboardData = [
    {
      key: 'totalAssigned',
      label: 'Assigned',
      value: assignments?.totalAssigned ?? 0,
      icon: 'list',
      variant: 'primary',
    },
    {
      key: 'inProgress',
      label: 'In Progress',
      value: assignments?.inProgress ?? 0,
      icon: 'time',
      variant: 'warning',
    },
    {
      key: 'completed',
      label: 'Completed',
      value: assignments?.completed ?? 0,
      icon: 'check',
      variant: 'success',
    },
    {
      key: 'submitted',
      label: 'Submitted',
      value: assignments?.submitted ?? 0,
      icon: 'send',
      variant: 'primary',
    },
    {
      key: 'approved',
      label: 'Approved',
      value: assignments?.approved ?? 0,
      icon: 'check',
      variant: 'success',
    },
    {
      key: 'rejected',
      label: 'Rejected',
      value: assignments?.rejected ?? 0,
      icon: 'close-circle',
      variant: 'error',
    },
  ];

  return statsArray;
};
