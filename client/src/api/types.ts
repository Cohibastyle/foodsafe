export type LessonType = 'STUDY' | 'QUIZ' | 'FLASHCARD';
export type LessonStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';

export interface Profile {
  id: string;
  email: string;
  displayName: string;
  xp: number;
  level: number;
  levelProgress: { xpIntoLevel: number; xpForLevel: number; nextLevelXp: number | null };
  hearts: number;
  maxHearts: number;
  nextHeartInMinutes: number | null;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  completedLessons: number;
  examPassed: boolean;
  badges: EarnedBadge[];
}

export interface EarnedBadge {
  slug: string;
  title: string;
  description: string;
  icon: string;
  earnedAt: string;
}

export interface BadgeState {
  slug: string;
  title: string;
  description: string;
  icon: string;
  earned: boolean;
  earnedAt: string | null;
}

export interface LessonSummary {
  id: string;
  slug: string;
  title: string;
  type: LessonType;
  order: number;
  xpReward: number;
  counts: { questions: number; flashcards: number; sections: number };
  status: LessonStatus;
  bestScore: number | null;
  locked: boolean;
}

export interface ModuleSummary {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
  order: number;
  locked: boolean;
  complete: boolean;
  completedLessons: number;
  totalLessons: number;
  lessons: LessonSummary[];
}

export interface LessonDetail {
  id: string;
  slug: string;
  title: string;
  type: LessonType;
  xpReward: number;
  module: { slug: string; title: string; icon: string };
  status: LessonStatus;
  bestScore: number | null;
  sections: { heading: string; body: string }[];
  flashcards: { front: string; back: string }[];
  questions: QuizQuestion[];
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  choices: { id: string; text: string }[];
}

export interface AwardedBadge {
  slug: string;
  title: string;
  description: string;
  icon: string;
}

export interface QuizResult {
  score: number;
  total: number;
  passed: boolean;
  xpGained: number;
  xp: number;
  level: number;
  hearts: number;
  maxHearts: number;
  currentStreak: number;
  results: {
    questionId: string;
    chosenId: string | null;
    correctChoiceId: string | null;
    isCorrect: boolean;
    explanation: string;
  }[];
  newBadges: AwardedBadge[];
}

export interface ExamStart {
  attemptId: string;
  timeLimitMinutes: number;
  passRatio: number;
  total: number;
  questions: QuizQuestion[];
}

export interface ExamResult {
  score: number;
  total: number;
  passed: boolean;
  passRatio: number;
  percentage: number;
  xpGained: number;
  xp: number;
  level: number;
  results: {
    questionId: string;
    prompt: string;
    chosenId: string | null;
    correctChoiceId: string | null;
    isCorrect: boolean;
    explanation: string;
  }[];
  newBadges: AwardedBadge[];
}

export interface Leaderboard {
  leaders: {
    rank: number;
    id: string;
    displayName: string;
    xp: number;
    level: number;
    currentStreak: number;
    isMe: boolean;
  }[];
  me: { rank: number; id: string; displayName: string; xp: number; level: number; currentStreak: number };
}
