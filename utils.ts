export const generateId = (): string => Math.random().toString(36).substring(2, 9);

export const getTodayKey = (): string => {
  const date = new Date();
  return date.toISOString().split('T')[0];
};

export const formatDateKey = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

// Check if a date is within a habit's active range
export const isHabitActiveForDate = (habit: any, date: Date): boolean => {
  const start = new Date(habit.startDate);
  start.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);

  if (target < start) return false;
  
  if (habit.endDate) {
    const end = new Date(habit.endDate);
    end.setHours(23, 59, 59, 999);
    if (target > end) return false;
  }
  
  return true;
};

// Get start of week (Monday)
export const getStartOfWeek = (date: Date): Date => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
  d.setDate(diff);
  d.setHours(0,0,0,0);
  return d;
};

// Get start of month
export const getStartOfMonth = (date: Date): Date => {
  const d = new Date(date);
  d.setDate(1);
  d.setHours(0,0,0,0);
  return d;
};

export const COLORS = [
  '#3b82f6', // Blue (Classic)
  '#ef4444', // Red (Energy)
  '#f97316', // Orange (Vitality)
  '#10b981', // Green (Growth)
  '#8b5cf6', // Purple (Wisdom)
  '#ec4899', // Pink (Love)
];

export const ICONS = ['activity', 'book', 'coffee', 'droplet', 'heart', 'moon', 'music', 'sun', 'zap', 'star', 'smile', 'dumbbell'];