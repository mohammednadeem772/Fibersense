export const STATUS_COLORS = {
  Completed: 'bg-teal-600',
  'In Progress': 'bg-sky-500',
  Approved: 'bg-emerald-500',
  Review: 'bg-amber-400',
  Assigned: 'bg-indigo-400',
  'Not Started': 'bg-gray-300',
} as const;

export const PROGRESS_COLORS = {
  Completed: 'bg-teal-600',
  Approved: 'bg-emerald-500',
  'In Progress': 'bg-yellow-500',
  Review: 'bg-amber-400',
  Assigned: 'bg-slate-400',
  'Not Started': 'bg-gray-300',
} as const;

export const HEX_COLOR_MAP: { [key: string]: string } = {
  // text-gray-500
  'text-gray-500': '#6B7280', 
  // text-blue-500
  'text-blue-500': '#3B82F6', 
  // text-emerald-500 (Success)
  'text-emerald-500': '#10B981', 
  // text-amber-500 (Warning)
  'text-amber-500': '#F59E0B', 
  // text-red-500 (Error)
  'text-red-500': '#EF4444', 
} as const;
