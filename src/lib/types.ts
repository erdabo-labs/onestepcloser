export interface DailyLog {
  id: string;
  date: string;
  water: number;
  created_at: string;
}

export interface Walk {
  id: string;
  date: string;
  duration: number;
  feeling: string | null;
  logged_at: string;
}

export interface Meal {
  id: string;
  date: string;
  slot: "morning" | "midday" | "evening" | "snack";
  note: string;
  logged_at: string;
}

export interface WeightEntry {
  id: string;
  weight: number;
  logged_at: string;
}

export interface Setting {
  id: string;
  key: string;
  value: string;
}

export type MealSlot = "morning" | "midday" | "evening" | "snack";
export type Feeling = "😫" | "😐" | "🙂" | "💪";
