export type ModuleId =
  | 'home'
  | 'neural'
  | 'logic'
  | 'science'
  | 'cosmos'
  | 'mystery'
  | 'ai'
  | 'strategy'
  | 'evolution'
  | 'boss'
  | 'admin';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  avatarColor: string;
  createdAt: string;
}

export interface AttemptRecord {
  id: string;
  module: Exclude<ModuleId, 'home' | 'admin' | 'evolution'>;
  topic: string;
  title: string;
  score: number;
  maxScore: number;
  accuracy: number;
  durationSec: number;
  correct: boolean;
  timestamp: string;
  errorNote?: string;
}

export interface DailyMission {
  id: string;
  title: string;
  module: ModuleId;
  target: number;
  progress: number;
  xpReward: number;
  completed: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  xpBonus: number;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface AppState {
  user: UserAccount | null;
  xp: number;
  level: number;
  streakDays: number;
  lastActiveDate: string;
  attempts: AttemptRecord[];
  missions: DailyMission[];
  achievements: Achievement[];
  reducedEffects: boolean;
  domainScores: Record<string, number>;
}
