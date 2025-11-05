export const STATUS_COLORS = {
  Completed: 'bg-orange-400',
  'In Progress': 'bg-blue-600',
  Assigned: 'bg-gray-400',
  Approved: 'bg-green-600',
  Review: 'bg-yellow-400',
  'Not Started': 'bg-gray-400',
} as const;

export const PROGRESS_COLORS = {
  Completed: 'bg-orange-400',
  'In Progress': 'bg-yellow-400',
  Assigned: 'bg-gray-300',
  Approved: 'bg-green-500',
  Review: 'bg-yellow-400',
  'Not Started': 'bg-gray-400',
} as const;
