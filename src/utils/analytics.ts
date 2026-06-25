import { MockTest, SectionStats, Insights } from '../types';
import { storage } from './storage';

export const analytics = {
  getOverallStats: (mocks: MockTest[]) => {
    if (mocks.length === 0) return null;

    const percentiles = mocks.map(m => m.percentile);
    const latest = percentiles[percentiles.length - 1];
    const best = Math.max(...percentiles);
    const average = percentiles.reduce((a, b) => a + b, 0) / percentiles.length;

    return {
      totalMocks: mocks.length,
      best,
      average,
      latest,
    };
  },

  getSectionStats: (mocks: MockTest[]): SectionStats[] => {
    if (mocks.length === 0) return [];

    const sections: Array<'VARC' | 'DILR' | 'QA'> = ['VARC', 'DILR', 'QA'];

    return sections.map((section) => {
      let scores: number[];
      if (section === 'VARC') scores = mocks.map(m => m.varcScore);
      else if (section === 'DILR') scores = mocks.map(m => m.dilrScore);
      else scores = mocks.map(m => m.qaScore);

      const latest = scores[scores.length - 1];
      const best = Math.max(...scores);
      const average = scores.reduce((a, b) => a + b, 0) / scores.length;

      // Calculate trend
      const recent = scores.slice(-5);
      const earlier = scores.slice(-10, -5);
      let trend: 'improving' | 'declining' | 'stable' = 'stable';
      
      if (recent.length >= 3) {
        const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
        if (earlier.length >= 3) {
          const earlierAvg = earlier.reduce((a, b) => a + b, 0) / earlier.length;
          if (recentAvg > earlierAvg + 2) trend = 'improving';
          else if (recentAvg < earlierAvg - 2) trend = 'declining';
        }
      }

      return { section, average, best, latest, trend };
    });
  },

  getInsights: (mocks: MockTest[]): Insights => {
    if (mocks.length === 0) {
      return {
        strongestSection: 'N/A',
        weakestSection: 'N/A',
        improvementTrend: 'No data available',
        percentileToGoal: 0,
        messages: ['Add mock tests to see insights'],
      };
    }

    const sectionStats = analytics.getSectionStats(mocks);
    const goal = storage.getGoal();
    const latestPercentile = mocks[mocks.length - 1].percentile;

    // Find strongest and weakest by average
    const sortedByAvg = [...sectionStats].sort((a, b) => b.average - a.average);
    const strongest = sortedByAvg[0].section;
    const weakest = sortedByAvg[sortedByAvg.length - 1].section;

    // Generate messages
    const messages: string[] = [];

    // Section comparison
    const varc = sectionStats.find(s => s.section === 'VARC');
    const dilr = sectionStats.find(s => s.section === 'DILR');
    const qa = sectionStats.find(s => s.section === 'QA');

    if (varc && dilr) {
      if (dilr.trend === 'improving' && varc.trend !== 'improving') {
        messages.push('Your DILR percentile is improving faster than VARC.');
      }
    }

    if (qa) {
      const recentQa = mocks.slice(-5).map(m => m.qaScore);
      const recentOverall = mocks.slice(-5).map(m => m.overallScore);
      if (recentQa.length >= 3 && recentOverall.length >= 3) {
        const qaAvg = recentQa.reduce((a, b) => a + b, 0) / recentQa.length;
        const overallAvg = recentOverall.reduce((a, b) => a + b, 0) / recentOverall.length;
        if (qaAvg < overallAvg - 10) {
          messages.push('Your QA performance drops after difficult mocks.');
        }
      }
    }

    // Trend analysis
    const recentPercentiles = mocks.slice(-5).map(m => m.percentile);
    if (recentPercentiles.length >= 3) {
      const firstHalf = recentPercentiles.slice(0, Math.floor(recentPercentiles.length / 2));
      const secondHalf = recentPercentiles.slice(Math.floor(recentPercentiles.length / 2));
      const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
      const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
      
      if (secondAvg > firstAvg + 1) {
        messages.push('Your percentile is trending upward in recent mocks.');
      } else if (secondAvg < firstAvg - 1) {
        messages.push('Your percentile has declined in recent mocks. Focus on weak areas.');
      }
    }

    // Goal progress
    const percentileToGoal = Math.max(0, goal - latestPercentile);
    if (percentileToGoal > 0) {
      messages.push(`You need approximately ${percentileToGoal.toFixed(1)} percentile improvement to reach ${goal}.`);
    } else {
      messages.push(`Congratulations! You've reached your goal of ${goal} percentile!`);
    }

    // Section-specific advice
    if (weakest === 'VARC') {
      messages.push('Focus on reading comprehension and vocabulary for VARC improvement.');
    } else if (weakest === 'DILR') {
      messages.push('Practice more puzzles and logical reasoning sets for DILR.');
    } else if (weakest === 'QA') {
      messages.push('Strengthen your basics and practice speed math for QA.');
    }

    return {
      strongestSection: strongest,
      weakestSection: weakest,
      improvementTrend: messages[0] || 'Steady progress',
      percentileToGoal,
      messages,
    };
  },

  getImprovementOverLast5: (mocks: MockTest[]) => {
    if (mocks.length < 2) return 0;
    
    const recent = mocks.slice(-5);
    if (recent.length < 2) return 0;

    const first = recent[0].percentile;
    const last = recent[recent.length - 1].percentile;
    return last - first;
  },
};
