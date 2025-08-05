// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  licenseKey: string;
  team?: string;
  createdAt: string;
  lastLoginAt?: string;
}

export type UserRole = 'master_admin' | 'super_admin' | 'admin' | 'quiz_conductor' | 'participant' | 'viewer';

// Quiz Types
export interface Quiz {
  id: string;
  title: string;
  description: string;
  levels: number;
  totalTime: number; // in seconds
  createdBy: string;
  createdAt: string;
  isActive: boolean;
  team?: string;
}

export interface Question {
  id: string;
  quizId: string;
  level: number;
  type: QuestionType;
  question: string;
  options?: string[];
  correct: string[];
  category: string;
  timeLimit?: number;
  hint?: string;
  hintPenalty: number; // percentage
}

export type QuestionType = 'MCQ' | 'Multiple Select' | 'Text' | 'Reasoning';

// Attempt Types
export interface QuizAttempt {
  id: string;
  userId: string;
  quizId: string;
  startTime: string;
  endTime?: string;
  currentLevel: number;
  isCompleted: boolean;
  totalScore: number;
  levelScores: Record<string, LevelScore>;
}

export interface LevelScore {
  level: number;
  score: number;
  timeSpent: number;
  hintUsed: boolean;
  answers: Record<string, string[]>;
  submittedAt: string;
}

// License Types
export interface License {
  licenseKey: string;
  type: LicenseType;
  assignedTo: string[];
  expires: string;
  status: LicenseStatus;
  maxUsers: number;
  team?: string;
  createdBy: string;
  createdAt: string;
}

export type LicenseType = 'individual' | 'team' | 'enterprise';
export type LicenseStatus = 'active' | 'expired' | 'suspended';

// Session Types
export interface Session {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  team?: string;
  licenseKey: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Dashboard Types
export interface DashboardStats {
  totalUsers: number;
  activeQuizzes: number;
  totalAttempts: number;
  licenseUsage: {
    used: number;
    total: number;
  };
}

export interface LeaderboardEntry {
  userId: string;
  userName: string;
  totalScore: number;
  timeSpent: number;
  quizId: string;
  completedAt: string;
}

// Timer Types
export interface TimerState {
  timeRemaining: number;
  isRunning: boolean;
  level: number;
}

// Form Types
export interface LoginForm {
  email: string;
  password: string;
}

export interface SignupForm {
  name: string;
  email: string;
  password: string;
  licenseKey: string;
}

export interface QuizForm {
  title: string;
  description: string;
  levels: number;
  totalTime: number;
  team?: string;
}

export interface QuestionForm {
  type: QuestionType;
  question: string;
  options?: string[];
  correct: string[];
  category: string;
  timeLimit?: number;
  hint?: string;
  hintPenalty: number;
}