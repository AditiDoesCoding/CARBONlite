export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  onboardingComplete: boolean;
  baseline: number; // tonnes/year
  quizAnswers?: QuizAnswers;
  createdAt: number;
}

export interface QuizAnswers {
  transport: 'car' | 'motorbike' | 'bus' | 'train' | 'walk';
  diet: 'meat_daily' | 'meat_sometimes' | 'vegetarian' | 'vegan';
  energy: 'standard_grid' | 'renewable' | 'solar' | 'no_electricity';
  shopping: 'buy_often' | 'occasionally' | 'rarely' | 'secondhand';
  flights: 'none' | 'low' | 'medium' | 'high';
}

export type ActivityType =
  | 'car'
  | 'motorbike'
  | 'bus'
  | 'train'
  | 'walk'
  | 'meat_meal'
  | 'ac'
  | 'online_delivery'
  | 'domestic_flight';

export interface Activity {
  type: ActivityType;
  value?: number; // km or hours depending on type
  co2: number; // kg
}

export interface LogEntry {
  id: string;
  userId: string;
  activities: Activity[];
  totalCO2: number; // kg
  date: string; // YYYY-MM-DD
  createdAt: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: number;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: string;
  durationDays: number;
  co2SavingPerDay: number;
  checkins: string[]; // array of date strings YYYY-MM-DD
  active: boolean;
}

export interface GeminiTip {
  tip: string;
  saving_kg: number;
  category: string;
}

export interface ScannedReceipt {
  activity: string;
  amount: number;
  unit: string;
  co2_kg: number;
  explanation: string;
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  monthlyCO2: number;
  rank?: number;
}
