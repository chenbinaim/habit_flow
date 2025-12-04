export enum FrequencyType {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
}

export enum HabitStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  ARCHIVED = 'ARCHIVED',
}

export interface Habit {
  id: string;
  name: string; // Max 15 chars
  description?: string;
  frequencyType: FrequencyType;
  targetCount: number; // e.g., 1 time per day, 3 times per week
  startDate: string; // ISO Date string
  endDate?: string; // ISO Date string, undefined means long-term
  status: HabitStatus;
  color: string;
  icon: string;
  createdAt: number;
}

export interface CheckInRecord {
  id: string;
  habitId: string;
  timestamp: number; // Unix timestamp
  dateKey: string; // YYYY-MM-DD for easy querying
}

export interface UserProfile {
  name: string;
  avatarUrl: string;
  theme: 'light' | 'dark';
}

export type ViewState = 'dashboard' | 'stats' | 'manage' | 'profile';
