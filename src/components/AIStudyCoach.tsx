import { useMemo } from 'react';
import { storage } from '../utils/storage';
import { sampleQuestions } from '../data/questions';
import { Brain, Target, TrendingUp, BookOpen, Clock, Award, Lightbulb, CheckCircle, AlertTriangle } from 'lucide-react';

export default function AIStudyCoach() {
  const mocks = storage.getMocks();
  const attempts = storage.getAttempts();
  const goal = storage.getGoal();
  const streakData = storage.getStreakData();

  // Mock Performance Analysis
  const mockAnalysis = useMemo(() => {
    if (mocks.length === 0) return null;

    const latestMock = mocks[mocks.length - 1];
    const firstMock = mocks[0];
    
    const percentileImprovement = latestMock.percentile - firstMock.percentile;
    const avgPercentile = mocks.reduce((sum, m) => sum + m.percentile, 0) / mocks.length;
    
    const sectionTrends = {
      VARC: mocks.map(m => m.varcScore),
      DILR: mocks.map(m => m.dilrScore),
      QA: mocks.map(m => m.qaScore),
    };

    const getTrend = (scores: number[]) => {
      if (scores.length < 2) return 'stable';
      const recent = scores.slice(-3);
      const earlier = scores.slice(0, -3);
      if (earlier.length === 0) return 'stable';
      const avgRecent = recent.reduce((a, b) => a + b, 0) / recent.length;
      const avgEarlier = earlier.reduce((a, b) => a + b, 0) / earlier.length;
      if (avgRecent > avgEarlier + 2) return 'improving';
      if (avgRecent < avgEarlier - 2) return 'declining';
      return 'stable';
    };

    return {
      latestPercentile: latestMock.percentile,
      avgPercentile,
      percentileImprovement,
      sectionTrends: {
        VARC: getTrend(sectionTrends.VARC),
        DILR: getTrend(sectionTrends.DILR),
        QA: getTrend(sectionTrends.QA),
      },
    };
  }, [mocks]);

  // Topic-wise Accuracy Analysis
  const topicAnalysis = useMemo(() => {
    const topicMap: Record<string, { correct: number; total: number; section: string }> = {};

    sampleQuestions.forEach(q => {
      const topicAttempts = attempts.filter(a => a.questionId === q.id);
      const correct = topicAttempts.filter(a => a.isCorrect).length;
      const total = topicAttempts.length;

      if (total > 0) {
        topicMap[q.topic] = { correct, total, section: q.section };
      }
    });

    return Object.entries(topicMap).map(([topic, data]) => ({
      topic,
      accuracy: (data.correct / data.total) * 100,
      section: data.section,
      attempts: data.total,
    })).sort((a, b) => a.accuracy - b.accuracy);
  }, [attempts]);

  // Weakness Identification
  const weaknesses = useMemo(() => {
    return topicAnalysis
      .filter(t => t.attempts >= 3)
      .slice(0, 3);
  }, [topicAnalysis]);

  // Target Percentile Prediction
  const prediction = useMemo(() => {
    if (mocks.length < 2) return null;

    const recentMocks = mocks.slice(-5);
    const avgPercentile = recentMocks.reduce((sum, m) => sum + m.percentile, 0) / recentMocks.length;
    
    // Calculate improvement rate
    const improvementRate = (recentMocks[recentMocks.length - 1].percentile - recentMocks[0].percentile) / recentMocks.length;
    
    // Predict based on current rate
    const daysToExam = 90; // Assuming 90 days to exam
    const mocksPerWeek = 2;
    const totalMocksRemaining = (daysToExam / 7) * mocksPerWeek;
    const finalPrediction = avgPercentile + (improvementRate * totalMocksRemaining);

    return {
      current: avgPercentile,
      predicted: Math.min(100, Math.max(0, finalPrediction)),
      improvementRate,
      canReachGoal: finalPrediction >= goal,
      gap: goal - finalPrediction,
    };
  }, [mocks, goal]);

  // Daily Study Suggestions
  const dailySuggestions = useMemo(() => {
    const suggestions = [];

    if (weaknesses.length > 0) {
      suggestions.push({
        type: 'weakness',
        priority: 'high',
        title: `Focus on ${weaknesses[0].topic}`,
        description: `Your accuracy is only ${weaknesses[0].accuracy.toFixed(1)}%. Practice 10-15 questions today.`,
        icon: AlertTriangle,
      });
    }

    if (streakData.currentStreak === 0) {
      suggestions.push({
        type: 'streak',
        priority: 'high',
        title: 'Start your study streak',
        description: 'Solve at least 5 questions today to build consistency.',
        icon: Target,
      });
    } else if (streakData.currentStreak < 3) {
      suggestions.push({
        type: 'streak',
        priority: 'medium',
        title: 'Keep your streak going',
        description: `You're on a ${streakData.currentStreak}-day streak. Solve 10 questions to maintain it.`,
        icon: Award,
      });
    }

    if (mocks.length > 0 && mockAnalysis) {
      if (mockAnalysis.percentileImprovement < 0) {
        suggestions.push({
          type: 'performance',
          priority: 'high',
          title: 'Analyze recent mocks',
          description: 'Your percentile has dropped. Review your last 2 mocks to identify mistakes.',
          icon: TrendingUp,
        });
      }
    }

    if (attempts.length > 0) {
      const avgTime = attempts.reduce((sum, a) => sum + a.timeSpent, 0) / attempts.length;
      if (avgTime > 120) {
        suggestions.push({
          type: 'speed',
          priority: 'medium',
          title: 'Work on speed',
          description: `Your average time is ${Math.round(avgTime)}s per question. Try to reduce it under 90s.`,
          icon: Clock,
        });
      }
    }

    if (suggestions.length === 0) {
      suggestions.push({
        type: 'general',
        priority: 'low',
        title: 'Maintain your progress',
        description: 'You\'re doing great! Continue with your current study plan.',
        icon: CheckCircle,
      });
    }

    return suggestions;
  }, [weaknesses, streakData, mocks, mockAnalysis, attempts]);

  // Daily Study Plan Generation
  const studyPlan = useMemo(() => {
    const plan = [];
    
    // Morning session (2 hours)
    if (weaknesses.length > 0) {
      plan.push({
        time: 'Morning (2 hours)',
        activity: weaknesses[0].topic,
        details: `Practice 20 questions from ${weaknesses[0].topic}. Focus on understanding concepts.`,
        section: weaknesses[0].section,
      });
    } else {
      plan.push({
        time: 'Morning (2 hours)',
        activity: 'Mixed Practice',
        details: 'Solve 20 questions from different topics to maintain variety.',
        section: 'Mixed',
      });
    }

    // Afternoon session (1.5 hours)
    if (weaknesses.length > 1) {
      plan.push({
        time: 'Afternoon (1.5 hours)',
        activity: weaknesses[1].topic,
        details: `Practice 15 questions from ${weaknesses[1].topic}. Review mistakes.`,
        section: weaknesses[1].section,
      });
    } else {
      plan.push({
        time: 'Afternoon (1.5 hours)',
        activity: 'Reading Comprehension',
        details: 'Practice 3 RC passages. Focus on speed and accuracy.',
        section: 'VARC',
      });
    }

    // Evening session (1 hour)
    plan.push({
      time: 'Evening (1 hour)',
      activity: 'Review & Analysis',
      details: 'Review all questions solved today. Analyze mistakes and note key learnings.',
      section: 'Review',
    });

    return plan;
  }, [weaknesses]);

  if (mocks.length === 0 && attempts.length === 0) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary-100 to-accent-100 dark:from-primary-900/30 dark:to-accent-900/30 flex items-center justify-center">
          <Brain className="w-12 h-12 text-primary-500 dark:text-primary-400" />
        </div>
        <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
          AI Coach needs data
        </h3>
        <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
          Take mock tests or practice questions to get personalized AI coaching
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-3 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl">
          <Brain className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
            AI Study Coach
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Personalized insights and study recommendations
          </p>
        </div>
      </div>

      {/* Mock Performance Analysis */}
      {mockAnalysis && (
        <div className="card-gradient p-6 animate-slide-up" style={{ animationDelay: '0ms' }}>
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-xl">
              <TrendingUp className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
              Mock Performance Analysis
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Current Percentile</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {mockAnalysis.latestPercentile.toFixed(1)}%ile
              </p>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Average Percentile</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {mockAnalysis.avgPercentile.toFixed(1)}%ile
              </p>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Improvement</p>
              <p className={`text-2xl font-bold ${
                mockAnalysis.percentileImprovement >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {mockAnalysis.percentileImprovement >= 0 ? '+' : ''}{mockAnalysis.percentileImprovement.toFixed(1)}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium text-gray-900 dark:text-white mb-3">Section Trends</p>
            {(['VARC', 'DILR', 'QA'] as const).map(section => (
              <div key={section} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                <span className="text-gray-900 dark:text-white">{section}</span>
                <span className={`text-sm font-medium ${
                  mockAnalysis.sectionTrends[section] === 'improving' ? 'text-green-600' :
                  mockAnalysis.sectionTrends[section] === 'declining' ? 'text-red-600' :
                  'text-gray-600'
                }`}>
                  {mockAnalysis.sectionTrends[section] === 'improving' ? '↗ Improving' :
                   mockAnalysis.sectionTrends[section] === 'declining' ? '↘ Declining' :
                   '→ Stable'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Topic-wise Accuracy */}
      {topicAnalysis.length > 0 && (
        <div className="card-gradient p-6 animate-slide-up" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-accent-100 dark:bg-accent-900/30 rounded-xl">
              <BookOpen className="w-5 h-5 text-accent-600 dark:text-accent-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
              Topic-wise Accuracy
            </h3>
          </div>

          <div className="space-y-3">
            {topicAnalysis.map((topic) => (
              <div key={topic.topic} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{topic.topic}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{topic.section} • {topic.attempts} attempts</p>
                  </div>
                  <span className={`text-lg font-bold ${
                    topic.accuracy >= 70 ? 'text-green-600' :
                    topic.accuracy >= 50 ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {topic.accuracy.toFixed(1)}%
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className={`progress-fill ${
                      topic.accuracy >= 70 ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                      topic.accuracy >= 50 ? 'bg-gradient-to-r from-yellow-500 to-orange-500' :
                      'bg-gradient-to-r from-red-500 to-orange-500'
                    }`}
                    style={{ width: `${topic.accuracy}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weaknesses */}
      {weaknesses.length > 0 && (
        <div className="card-gradient p-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-xl">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
              Areas to Improve
            </h3>
          </div>

          <div className="space-y-3">
            {weaknesses.map((weakness) => (
              <div
                key={weakness.topic}
                className="p-4 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 rounded-xl border border-red-200/50 dark:border-red-700/50"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium text-gray-900 dark:text-white">{weakness.topic}</p>
                  <span className="text-sm text-red-600 dark:text-red-400 font-medium">
                    {weakness.accuracy.toFixed(1)}% accuracy
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {weakness.section} section needs focused practice
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Target Prediction */}
      {prediction && (
        <div className="card-gradient p-6 animate-slide-up" style={{ animationDelay: '300ms' }}>
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-xl">
              <Target className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
              Target Percentile Prediction
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Your Goal</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{goal}%ile</p>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Predicted Final</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {prediction.predicted.toFixed(1)}%ile
              </p>
            </div>
          </div>

          <div className={`p-4 rounded-xl ${
            prediction.canReachGoal
              ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700'
              : 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700'
          }`}>
            <p className="font-medium text-gray-900 dark:text-white mb-1">
              {prediction.canReachGoal
                ? '🎉 You\'re on track to reach your goal!'
                : '⚠️ You need to work harder to reach your goal'}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {prediction.canReachGoal
                ? `Continue your current pace and you should achieve ${goal}%ile.`
                : `You're ${prediction.gap.toFixed(1)}%ile short. Increase practice intensity by 30%.`}
            </p>
          </div>
        </div>
      )}

      {/* Daily Suggestions */}
      <div className="card-gradient p-6 animate-slide-up" style={{ animationDelay: '400ms' }}>
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl">
            <Lightbulb className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            What to Study Today
          </h3>
        </div>

        <div className="space-y-3">
          {dailySuggestions.map((suggestion) => {
            const Icon = suggestion.icon;
            return (
              <div
                key={suggestion.title}
                className={`p-4 rounded-xl border ${
                  suggestion.priority === 'high'
                    ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700'
                    : suggestion.priority === 'medium'
                    ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-700'
                    : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <Icon className={`w-5 h-5 mt-0.5 ${
                    suggestion.priority === 'high' ? 'text-red-600 dark:text-red-400' :
                    suggestion.priority === 'medium' ? 'text-yellow-600 dark:text-yellow-400' :
                    'text-green-600 dark:text-green-400'
                  }`} />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white mb-1">
                      {suggestion.title}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {suggestion.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Daily Study Plan */}
      <div className="card-gradient p-6 animate-slide-up" style={{ animationDelay: '500ms' }}>
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-accent-100 dark:bg-accent-900/30 rounded-xl">
            <Clock className="w-5 h-5 text-accent-600 dark:text-accent-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            Today's Study Plan
          </h3>
        </div>

        <div className="space-y-4">
          {studyPlan.map((session, index) => (
            <div
              key={index}
              className="p-4 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-700/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white mb-1">
                    {session.time}
                  </p>
                  <p className="text-lg font-semibold text-primary-600 dark:text-primary-400">
                    {session.activity}
                  </p>
                </div>
                <span className="px-3 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-lg">
                  {session.section}
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {session.details}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
