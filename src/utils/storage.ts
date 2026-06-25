import { MockTest, QuestionAttempt, PracticeSession, StreakData } from '../types';

const STORAGE_KEY = 'cat-commander-mocks';
const GOAL_KEY = 'cat-commander-goal';
const ATTEMPTS_KEY = 'cat-commander-attempts';
const SESSIONS_KEY = 'cat-commander-sessions';
const STREAK_KEY = 'cat-commander-streak';

export const storage = {
  getMocks: (): MockTest[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    try {
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  setMocks: (mocks: MockTest[]): void => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mocks));
  },

  addMock: (mock: MockTest): void => {
    const mocks = storage.getMocks();
    mocks.push(mock);
    storage.setMocks(mocks);
  },

  deleteMock: (id: string): void => {
    const mocks = storage.getMocks().filter(m => m.id !== id);
    storage.setMocks(mocks);
  },

  getGoal: (): number => {
    const data = localStorage.getItem(GOAL_KEY);
    return data ? parseFloat(data) : 99.9;
  },

  setGoal: (goal: number): void => {
    localStorage.setItem(GOAL_KEY, goal.toString());
  },

  // Question Attempts
  getAttempts: (): QuestionAttempt[] => {
    const data = localStorage.getItem(ATTEMPTS_KEY);
    if (!data) return [];
    try {
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  setAttempts: (attempts: QuestionAttempt[]): void => {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts));
  },

  addAttempt: (attempt: QuestionAttempt): void => {
    const attempts = storage.getAttempts();
    attempts.push(attempt);
    storage.setAttempts(attempts);
  },

  // Practice Sessions
  getSessions: (): PracticeSession[] => {
    const data = localStorage.getItem(SESSIONS_KEY);
    if (!data) return [];
    try {
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  setSessions: (sessions: PracticeSession[]): void => {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  },

  addSession: (session: PracticeSession): void => {
    const sessions = storage.getSessions();
    sessions.push(session);
    storage.setSessions(sessions);
  },

  // Streak Data
  getStreakData: (): StreakData => {
    const data = localStorage.getItem(STREAK_KEY);
    if (data) {
      try {
        return JSON.parse(data);
      } catch {
        // fall through to default
      }
    }
    return {
      currentStreak: 0,
      longestStreak: 0,
      questionsSolvedToday: 0,
      lastActiveDate: '',
      weeklyProgress: [],
    };
  },

  setStreakData: (streakData: StreakData): void => {
    localStorage.setItem(STREAK_KEY, JSON.stringify(streakData));
  },

  updateStreak: (questionsSolved: number): StreakData => {
    const streakData = storage.getStreakData();
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    if (streakData.lastActiveDate === today) {
      streakData.questionsSolvedToday += questionsSolved;
    } else if (streakData.lastActiveDate === yesterday) {
      streakData.currentStreak += 1;
      streakData.questionsSolvedToday = questionsSolved;
    } else if (streakData.lastActiveDate !== today) {
      streakData.currentStreak = 1;
      streakData.questionsSolvedToday = questionsSolved;
    }

    if (streakData.currentStreak > streakData.longestStreak) {
      streakData.longestStreak = streakData.currentStreak;
    }

    streakData.lastActiveDate = today;

    // Update weekly progress
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekProgress = streakData.weeklyProgress.filter(
      wp => new Date(wp.date) >= weekStart
    );
    
    const todayEntry = weekProgress.find(wp => wp.date === today);
    if (todayEntry) {
      todayEntry.questionsSolved += questionsSolved;
    } else {
      weekProgress.push({ date: today, questionsSolved });
    }
    streakData.weeklyProgress = weekProgress;

    storage.setStreakData(streakData);
    return streakData;
  },

  clearAll: (): void => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(GOAL_KEY);
    localStorage.removeItem(ATTEMPTS_KEY);
    localStorage.removeItem(SESSIONS_KEY);
    localStorage.removeItem(STREAK_KEY);
  },
};
