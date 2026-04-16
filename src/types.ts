export type HabitStatus = 'done' | 'partial' | 'none';

export interface HabitSelections {
  btaps: HabitStatus;
  email: HabitStatus;
  gchat: HabitStatus;
  asana: HabitStatus;
  drive: HabitStatus;
}

export interface CheckInEntry {
  landmanId: string;
  date: string; // YYYY-MM-DD
  habits: HabitSelections;
  // Backend metadata — present after API sync, absent for optimistic local entries
  id?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Landman {
  id: string;
  name: string;
  role: string;
  avatar: string;
}

