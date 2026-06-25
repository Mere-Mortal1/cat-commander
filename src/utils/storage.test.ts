import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { storage } from './storage';
import { MockTest, QuestionAttempt, PracticeSession } from '../types';

const mockTest: MockTest = {
  id: '1',
  date: '2024-01-15',
  varcScore: 45,
  dilrScore: 52,
  qaScore: 38,
  overallScore: 135,
  percentile: 95.5,
};

const mockTest2: MockTest = {
  id: '2',
  date: '2024-01-22',
  varcScore: 48,
  dilrScore: 55,
  qaScore: 42,
  overallScore: 145,
  percentile: 97.2,
};

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('getMocks / setMocks', () => {
    it('returns empty array when no data', () => {
      expect(storage.getMocks()).toEqual([]);
    });

    it('stores and retrieves mocks', () => {
      storage.setMocks([mockTest, mockTest2]);
      expect(storage.getMocks()).toEqual([mockTest, mockTest2]);
    });
  });

  describe('addMock', () => {
    it('adds a mock test to storage', () => {
      storage.addMock(mockTest);
      expect(storage.getMocks()).toEqual([mockTest]);
    });

    it('appends to existing mocks', () => {
      storage.addMock(mockTest);
      storage.addMock(mockTest2);
      expect(storage.getMocks()).toEqual([mockTest, mockTest2]);
    });
  });

  describe('deleteMock', () => {
    it('removes a mock by id', () => {
      storage.setMocks([mockTest, mockTest2]);
      storage.deleteMock('1');
      expect(storage.getMocks()).toEqual([mockTest2]);
    });

    it('does nothing if id not found', () => {
      storage.setMocks([mockTest]);
      storage.deleteMock('nonexistent');
      expect(storage.getMocks()).toEqual([mockTest]);
    });
  });

  describe('getGoal / setGoal', () => {
    it('returns default goal of 99.9', () => {
      expect(storage.getGoal()).toBe(99.9);
    });

    it('stores and retrieves goal', () => {
      storage.setGoal(95.0);
      expect(storage.getGoal()).toBe(95.0);
    });
  });

  describe('getAttempts / setAttempts / addAttempt', () => {
    const attempt: QuestionAttempt = {
      id: 'a1',
      questionId: 'q1',
      selectedAnswer: 1,
      isCorrect: true,
      timeSpent: 30,
      timestamp: '2024-01-15T10:00:00Z',
    };

    it('returns empty array when no attempts', () => {
      expect(storage.getAttempts()).toEqual([]);
    });

    it('stores and retrieves attempts', () => {
      storage.setAttempts([attempt]);
      expect(storage.getAttempts()).toEqual([attempt]);
    });

    it('adds an attempt', () => {
      storage.addAttempt(attempt);
      expect(storage.getAttempts()).toEqual([attempt]);
    });
  });

  describe('getSessions / setSessions / addSession', () => {
    const session: PracticeSession = {
      id: 's1',
      topic: 'Arithmetic',
      questions: [],
      startTime: '2024-01-15T10:00:00Z',
      endTime: '2024-01-15T10:30:00Z',
      totalAccuracy: 80,
      averageTime: 25,
    };

    it('returns empty array when no sessions', () => {
      expect(storage.getSessions()).toEqual([]);
    });

    it('stores and retrieves sessions', () => {
      storage.setSessions([session]);
      expect(storage.getSessions()).toEqual([session]);
    });

    it('adds a session', () => {
      storage.addSession(session);
      expect(storage.getSessions()).toEqual([session]);
    });
  });

  describe('getStreakData / setStreakData', () => {
    it('returns default streak data', () => {
      const data = storage.getStreakData();
      expect(data.currentStreak).toBe(0);
      expect(data.longestStreak).toBe(0);
      expect(data.questionsSolvedToday).toBe(0);
      expect(data.lastActiveDate).toBe('');
      expect(data.weeklyProgress).toEqual([]);
    });

    it('stores and retrieves streak data', () => {
      const streakData = {
        currentStreak: 5,
        longestStreak: 10,
        questionsSolvedToday: 3,
        lastActiveDate: 'Mon Jan 15 2024',
        weeklyProgress: [{ date: 'Mon Jan 15 2024', questionsSolved: 3 }],
      };
      storage.setStreakData(streakData);
      expect(storage.getStreakData()).toEqual(streakData);
    });
  });

  describe('updateStreak', () => {
    it('starts a new streak when no previous activity', () => {
      const result = storage.updateStreak(5);
      expect(result.currentStreak).toBe(1);
      expect(result.questionsSolvedToday).toBe(5);
      expect(result.lastActiveDate).toBe(new Date().toDateString());
    });

    it('increments questions solved when called same day', () => {
      const today = new Date().toDateString();
      storage.setStreakData({
        currentStreak: 3,
        longestStreak: 5,
        questionsSolvedToday: 2,
        lastActiveDate: today,
        weeklyProgress: [],
      });

      const result = storage.updateStreak(3);
      expect(result.questionsSolvedToday).toBe(5);
      expect(result.currentStreak).toBe(3);
    });

    it('continues streak when called next day', () => {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      storage.setStreakData({
        currentStreak: 3,
        longestStreak: 5,
        questionsSolvedToday: 2,
        lastActiveDate: yesterday,
        weeklyProgress: [],
      });

      const result = storage.updateStreak(4);
      expect(result.currentStreak).toBe(4);
      expect(result.questionsSolvedToday).toBe(4);
    });

    it('resets streak when gap is more than one day', () => {
      const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toDateString();
      storage.setStreakData({
        currentStreak: 10,
        longestStreak: 10,
        questionsSolvedToday: 5,
        lastActiveDate: twoDaysAgo,
        weeklyProgress: [],
      });

      const result = storage.updateStreak(2);
      expect(result.currentStreak).toBe(1);
      expect(result.longestStreak).toBe(10);
    });

    it('updates longest streak when current exceeds it', () => {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      storage.setStreakData({
        currentStreak: 5,
        longestStreak: 5,
        questionsSolvedToday: 2,
        lastActiveDate: yesterday,
        weeklyProgress: [],
      });

      const result = storage.updateStreak(3);
      expect(result.currentStreak).toBe(6);
      expect(result.longestStreak).toBe(6);
    });

    it('updates weekly progress', () => {
      const result = storage.updateStreak(5);
      const today = new Date().toDateString();
      const todayProgress = result.weeklyProgress.find(wp => wp.date === today);
      expect(todayProgress).toBeDefined();
      expect(todayProgress!.questionsSolved).toBe(5);
    });
  });

  describe('clearAll', () => {
    it('removes all stored data', () => {
      storage.addMock(mockTest);
      storage.setGoal(95.0);
      storage.addAttempt({
        id: 'a1',
        questionId: 'q1',
        selectedAnswer: 1,
        isCorrect: true,
        timeSpent: 30,
        timestamp: '2024-01-15T10:00:00Z',
      });

      storage.clearAll();

      expect(storage.getMocks()).toEqual([]);
      expect(storage.getGoal()).toBe(99.9);
      expect(storage.getAttempts()).toEqual([]);
      expect(storage.getSessions()).toEqual([]);
    });
  });
});
