import { describe, it, expect, beforeEach } from 'vitest';
import { analytics } from './analytics';
import { MockTest } from '../types';

const createMock = (overrides: Partial<MockTest> = {}): MockTest => ({
  id: crypto.randomUUID(),
  date: '2024-01-15',
  varcScore: 45,
  dilrScore: 52,
  qaScore: 38,
  overallScore: 135,
  percentile: 95.5,
  ...overrides,
});

describe('analytics.getOverallStats', () => {
  it('returns null for empty array', () => {
    expect(analytics.getOverallStats([])).toBeNull();
  });

  it('calculates stats for single mock', () => {
    const mocks = [createMock({ percentile: 90 })];
    const stats = analytics.getOverallStats(mocks);
    expect(stats).toEqual({
      totalMocks: 1,
      best: 90,
      average: 90,
      latest: 90,
    });
  });

  it('calculates stats for multiple mocks', () => {
    const mocks = [
      createMock({ percentile: 90 }),
      createMock({ percentile: 95 }),
      createMock({ percentile: 85 }),
    ];
    const stats = analytics.getOverallStats(mocks);
    expect(stats!.totalMocks).toBe(3);
    expect(stats!.best).toBe(95);
    expect(stats!.latest).toBe(85);
    expect(stats!.average).toBeCloseTo(90, 5);
  });
});

describe('analytics.getSectionStats', () => {
  it('returns empty array for empty mocks', () => {
    expect(analytics.getSectionStats([])).toEqual([]);
  });

  it('returns stats for all three sections', () => {
    const mocks = [
      createMock({ varcScore: 40, dilrScore: 50, qaScore: 30 }),
      createMock({ varcScore: 45, dilrScore: 55, qaScore: 35 }),
    ];
    const stats = analytics.getSectionStats(mocks);
    expect(stats.length).toBe(3);
    expect(stats[0].section).toBe('VARC');
    expect(stats[1].section).toBe('DILR');
    expect(stats[2].section).toBe('QA');
  });

  it('calculates correct averages', () => {
    const mocks = [
      createMock({ varcScore: 40, dilrScore: 50, qaScore: 30 }),
      createMock({ varcScore: 60, dilrScore: 70, qaScore: 50 }),
    ];
    const stats = analytics.getSectionStats(mocks);
    expect(stats[0].average).toBe(50); // VARC
    expect(stats[1].average).toBe(60); // DILR
    expect(stats[2].average).toBe(40); // QA
  });

  it('calculates correct best scores', () => {
    const mocks = [
      createMock({ varcScore: 40, dilrScore: 50, qaScore: 60 }),
      createMock({ varcScore: 60, dilrScore: 45, qaScore: 30 }),
    ];
    const stats = analytics.getSectionStats(mocks);
    expect(stats[0].best).toBe(60); // VARC
    expect(stats[1].best).toBe(50); // DILR
    expect(stats[2].best).toBe(60); // QA
  });

  it('calculates correct latest scores', () => {
    const mocks = [
      createMock({ varcScore: 40, dilrScore: 50, qaScore: 60 }),
      createMock({ varcScore: 55, dilrScore: 65, qaScore: 35 }),
    ];
    const stats = analytics.getSectionStats(mocks);
    expect(stats[0].latest).toBe(55); // VARC
    expect(stats[1].latest).toBe(65); // DILR
    expect(stats[2].latest).toBe(35); // QA
  });

  it('identifies improving trend', () => {
    // Need at least 10 mocks: 5 earlier (lower) + 5 recent (higher)
    const mocks = [
      // Earlier 5 with low VARC scores
      createMock({ varcScore: 30 }),
      createMock({ varcScore: 31 }),
      createMock({ varcScore: 32 }),
      createMock({ varcScore: 30 }),
      createMock({ varcScore: 31 }),
      // Recent 5 with higher VARC scores (more than 2 point diff)
      createMock({ varcScore: 40 }),
      createMock({ varcScore: 42 }),
      createMock({ varcScore: 41 }),
      createMock({ varcScore: 43 }),
      createMock({ varcScore: 44 }),
    ];
    const stats = analytics.getSectionStats(mocks);
    expect(stats[0].trend).toBe('improving');
  });

  it('identifies declining trend', () => {
    const mocks = [
      createMock({ varcScore: 50 }),
      createMock({ varcScore: 52 }),
      createMock({ varcScore: 51 }),
      createMock({ varcScore: 50 }),
      createMock({ varcScore: 51 }),
      createMock({ varcScore: 30 }),
      createMock({ varcScore: 32 }),
      createMock({ varcScore: 31 }),
      createMock({ varcScore: 30 }),
      createMock({ varcScore: 31 }),
    ];
    const stats = analytics.getSectionStats(mocks);
    expect(stats[0].trend).toBe('declining');
  });

  it('identifies stable trend', () => {
    const mocks = [
      createMock({ varcScore: 50 }),
      createMock({ varcScore: 50 }),
      createMock({ varcScore: 50 }),
      createMock({ varcScore: 50 }),
      createMock({ varcScore: 50 }),
      createMock({ varcScore: 50 }),
      createMock({ varcScore: 51 }),
      createMock({ varcScore: 50 }),
      createMock({ varcScore: 51 }),
      createMock({ varcScore: 50 }),
    ];
    const stats = analytics.getSectionStats(mocks);
    expect(stats[0].trend).toBe('stable');
  });

  it('returns stable trend when fewer than 3 recent mocks', () => {
    const mocks = [
      createMock({ varcScore: 30 }),
      createMock({ varcScore: 60 }),
    ];
    const stats = analytics.getSectionStats(mocks);
    expect(stats[0].trend).toBe('stable');
  });
});

describe('analytics.getInsights', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns default insights for empty mocks', () => {
    const insights = analytics.getInsights([]);
    expect(insights.strongestSection).toBe('N/A');
    expect(insights.weakestSection).toBe('N/A');
    expect(insights.messages).toContain('Add mock tests to see insights');
  });

  it('identifies strongest and weakest sections', () => {
    const mocks = [
      createMock({ varcScore: 60, dilrScore: 40, qaScore: 50 }),
      createMock({ varcScore: 65, dilrScore: 42, qaScore: 48 }),
      createMock({ varcScore: 62, dilrScore: 38, qaScore: 52 }),
    ];
    const insights = analytics.getInsights(mocks);
    expect(insights.strongestSection).toBe('VARC');
    expect(insights.weakestSection).toBe('DILR');
  });

  it('calculates percentile gap to goal', () => {
    localStorage.setItem('cat-commander-goal', '99');
    const mocks = [createMock({ percentile: 95 })];
    const insights = analytics.getInsights(mocks);
    expect(insights.percentileToGoal).toBe(4);
  });

  it('shows congratulations when goal is reached', () => {
    localStorage.setItem('cat-commander-goal', '95');
    const mocks = [createMock({ percentile: 96 })];
    const insights = analytics.getInsights(mocks);
    expect(insights.percentileToGoal).toBe(0);
    expect(insights.messages.some(m => m.includes('Congratulations'))).toBe(true);
  });

  it('provides section-specific advice for VARC weakness', () => {
    const mocks = [
      createMock({ varcScore: 20, dilrScore: 60, qaScore: 60 }),
      createMock({ varcScore: 22, dilrScore: 62, qaScore: 58 }),
      createMock({ varcScore: 21, dilrScore: 61, qaScore: 59 }),
    ];
    const insights = analytics.getInsights(mocks);
    expect(insights.messages.some(m => m.includes('reading comprehension'))).toBe(true);
  });

  it('provides section-specific advice for DILR weakness', () => {
    const mocks = [
      createMock({ varcScore: 60, dilrScore: 20, qaScore: 60 }),
      createMock({ varcScore: 62, dilrScore: 22, qaScore: 58 }),
      createMock({ varcScore: 61, dilrScore: 21, qaScore: 59 }),
    ];
    const insights = analytics.getInsights(mocks);
    expect(insights.messages.some(m => m.includes('puzzles and logical reasoning'))).toBe(true);
  });

  it('provides section-specific advice for QA weakness', () => {
    const mocks = [
      createMock({ varcScore: 60, dilrScore: 60, qaScore: 20 }),
      createMock({ varcScore: 62, dilrScore: 58, qaScore: 22 }),
      createMock({ varcScore: 61, dilrScore: 59, qaScore: 21 }),
    ];
    const insights = analytics.getInsights(mocks);
    expect(insights.messages.some(m => m.includes('speed math'))).toBe(true);
  });

  it('detects upward percentile trend', () => {
    const mocks = [
      createMock({ percentile: 80 }),
      createMock({ percentile: 82 }),
      createMock({ percentile: 85 }),
      createMock({ percentile: 88 }),
      createMock({ percentile: 92 }),
    ];
    const insights = analytics.getInsights(mocks);
    expect(insights.messages.some(m => m.includes('trending upward'))).toBe(true);
  });

  it('detects downward percentile trend', () => {
    const mocks = [
      createMock({ percentile: 95 }),
      createMock({ percentile: 92 }),
      createMock({ percentile: 88 }),
      createMock({ percentile: 85 }),
      createMock({ percentile: 80 }),
    ];
    const insights = analytics.getInsights(mocks);
    expect(insights.messages.some(m => m.includes('declined'))).toBe(true);
  });
});

describe('analytics.getImprovementOverLast5', () => {
  it('returns 0 for empty array', () => {
    expect(analytics.getImprovementOverLast5([])).toBe(0);
  });

  it('returns 0 for single mock', () => {
    expect(analytics.getImprovementOverLast5([createMock()])).toBe(0);
  });

  it('calculates improvement for multiple mocks', () => {
    const mocks = [
      createMock({ percentile: 85 }),
      createMock({ percentile: 88 }),
      createMock({ percentile: 90 }),
      createMock({ percentile: 92 }),
      createMock({ percentile: 95 }),
    ];
    expect(analytics.getImprovementOverLast5(mocks)).toBe(10);
  });

  it('only considers last 5 mocks', () => {
    const mocks = [
      createMock({ percentile: 50 }), // ignored
      createMock({ percentile: 60 }), // ignored
      createMock({ percentile: 85 }),
      createMock({ percentile: 88 }),
      createMock({ percentile: 90 }),
      createMock({ percentile: 92 }),
      createMock({ percentile: 95 }),
    ];
    expect(analytics.getImprovementOverLast5(mocks)).toBe(10);
  });

  it('returns negative value for decline', () => {
    const mocks = [
      createMock({ percentile: 95 }),
      createMock({ percentile: 92 }),
      createMock({ percentile: 90 }),
    ];
    expect(analytics.getImprovementOverLast5(mocks)).toBe(-5);
  });
});
