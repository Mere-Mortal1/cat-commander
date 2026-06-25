export interface MockTest {
  id: string;
  date: string;
  varcScore: number;
  dilrScore: number;
  qaScore: number;
  overallScore: number;
  percentile: number;
}

export interface MockTest {
  id: string;
  date: string;
  varcScore: number;
  dilrScore: number;
  qaScore: number;
  overallScore: number;
  percentile: number;
}

export interface SectionalMock {
  id: string;
  date: string;
  section: 'VARC' | 'DILR' | 'QA';
  score: number;
  percentile: number;
}

export interface SectionStats {

export interface SectionStats {
  section: 'VARC' | 'DILR' | 'QA';
  average: number;
  best: number;
  latest: number;
  trend: 'improving' | 'declining' | 'stable';
}

export interface Insights {
  strongestSection: string;
  weakestSection: string;
  improvementTrend: string;
  percentileToGoal: number;
  messages: string[];
}

// Question Bank Types
export type Section = 'VARC' | 'DILR' | 'QA';
export type Topic = 
  // VARC Topics
  | 'Reading Comprehension' | 'Para Jumbles' | 'Para Summary' | 'Odd One Out'
  // DILR Topics
  | 'Arrangements' | 'Games and Tournaments' | 'Venn Diagrams' | 'Caselets'
  // QA Topics
  | 'Arithmetic' | 'Algebra' | 'Geometry' | 'Number System' | 'Modern Math';

export interface Question {
  id: string;
  section: Section;
  topic: Topic;
  question: string;
  options: string[];
  correctAnswer: number; // index of correct option
  explanation: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface QuestionAttempt {
  id: string;
  questionId: string;
  selectedAnswer: number;
  isCorrect: boolean;
  timeSpent: number; // in seconds
  timestamp: string;
}

export interface PracticeSession {
  id: string;
  topic: Topic;
  questions: QuestionAttempt[];
  startTime: string;
  endTime: string;
  totalAccuracy: number;
  averageTime: number;
}

export interface TopicPerformance {
  topic: Topic;
  section: Section;
  totalAttempted: number;
  correct: number;
  accuracy: number;
  averageTime: number;
  lastAttempted: string;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  questionsSolvedToday: number;
  lastActiveDate: string;
  weeklyProgress: { date: string; questionsSolved: number }[];
}
