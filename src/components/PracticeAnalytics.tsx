import { useMemo } from 'react';
import { storage } from '../utils/storage';
import { sampleQuestions } from '../data/questions';
import { computeTopicAccuracy, getSectionAccuracy } from '../utils/topicAnalysis';
import { PRIORITY_COLORS, DEFAULT_PRIORITY_COLOR, CHART_TOOLTIP_STYLE_ALT } from '../utils/constants';
import EmptyState from './EmptyState';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, Flame, Target, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function PracticeAnalytics() {
  const attempts = storage.getAttempts();
  const sessions = storage.getSessions();

  const topicHeatmapData = useMemo(() => {
    return computeTopicAccuracy(sampleQuestions, attempts)
      .filter(t => t.count > 0)
      .map(t => ({ topic: t.topic, accuracy: t.accuracy, count: t.count }));
  }, [attempts]);

  const improvementTrend = useMemo(() => {
    const recentSessions = sessions.slice(-10);
    return recentSessions.map((session, index) => ({
      session: index + 1,
      accuracy: session.totalAccuracy,
      avgTime: session.averageTime,
    }));
  }, [sessions]);

  const recommendedTopics = useMemo(() => {
    const topicData = topicHeatmapData
      .filter(t => t.count >= 3)
      .sort((a, b) => a.accuracy - b.accuracy)
      .slice(0, 5);

    return topicData.map(t => ({
      topic: t.topic,
      accuracy: t.accuracy,
      priority: t.accuracy < 50 ? 'High' : t.accuracy < 70 ? 'Medium' : 'Low',
    }));
  }, [topicHeatmapData]);

  const getHeatmapColor = (accuracy: number) => {
    if (accuracy >= 80) return 'from-green-400 to-emerald-500';
    if (accuracy >= 60) return 'from-yellow-400 to-orange-500';
    if (accuracy >= 40) return 'from-orange-400 to-red-500';
    return 'from-red-400 to-red-600';
  };

  if (attempts.length === 0) {
    return (
      <EmptyState
        icon={TrendingUp}
        title="No analytics yet"
        description="Practice more questions to unlock detailed analytics and insights"
      />
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Strengths & Weaknesses Heatmap */}
      <div className="card-gradient p-6 animate-slide-up" style={{ animationDelay: '0ms' }}>
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-xl">
            <Flame className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
              Topic Strength Heatmap
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Visual representation of your performance across topics
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {topicHeatmapData.map((item) => (
            <div
              key={item.topic}
              className={`p-4 rounded-xl bg-gradient-to-br ${getHeatmapColor(item.accuracy)} text-white shadow-lg hover:shadow-xl transition-shadow cursor-pointer`}
            >
              <p className="text-sm font-medium mb-1 truncate" title={item.topic}>
                {item.topic}
              </p>
              <p className="text-2xl font-bold">
                {item.accuracy.toFixed(0)}%
              </p>
              <p className="text-xs opacity-80">
                {item.count} attempts
              </p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center space-x-6 mt-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded bg-gradient-to-br from-green-400 to-emerald-500" />
            <span className="text-gray-600 dark:text-gray-400">Strong (80%+)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded bg-gradient-to-br from-yellow-400 to-orange-500" />
            <span className="text-gray-600 dark:text-gray-400">Good (60-80%)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded bg-gradient-to-br from-orange-400 to-red-500" />
            <span className="text-gray-600 dark:text-gray-400">Needs Work (40-60%)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded bg-gradient-to-br from-red-400 to-red-600" />
            <span className="text-gray-600 dark:text-gray-400">Weak (&lt;40%)</span>
          </div>
        </div>
      </div>

      {/* Improvement Trend */}
      {improvementTrend.length > 0 && (
        <div className="card-gradient p-6 animate-slide-up" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-accent-100 dark:bg-accent-900/30 rounded-xl">
              <TrendingUp className="w-5 h-5 text-accent-600 dark:text-accent-400" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                Improvement Trend
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Track your accuracy over recent practice sessions
              </p>
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={improvementTrend}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                <XAxis 
                  dataKey="session" 
                  className="text-gray-600 dark:text-gray-400"
                  stroke="currentColor"
                />
                <YAxis 
                  className="text-gray-600 dark:text-gray-400"
                  stroke="currentColor"
                />
                <Tooltip {...CHART_TOOLTIP_STYLE_ALT} />
                <Bar dataKey="accuracy" fill="url(#gradient)" radius={[4, 4, 0, 0]}>
                  {improvementTrend.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.accuracy >= 70 ? '#10b981' : entry.accuracy >= 50 ? '#f59e0b' : '#ef4444'}
                    />
                  ))}
                </Bar>
                <defs>
                  <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.2} />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Recommended Topics */}
      <div className="card-gradient p-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-xl">
            <Target className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
              Recommended Topics to Practice
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Focus on these areas to improve your overall performance
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {recommendedTopics.length > 0 ? (
            recommendedTopics.map((item, index) => (
              <div
                key={item.topic}
                className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-700/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center space-x-4">
                  <span className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-primary-500 to-accent-500 text-white rounded-full font-semibold text-sm">
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {item.topic}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Current accuracy: {item.accuracy.toFixed(1)}%
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span
                    className={`px-3 py-1 text-xs font-medium rounded-lg ${PRIORITY_COLORS[item.priority] || DEFAULT_PRIORITY_COLOR}`}
                  >
                    {item.priority} Priority
                  </span>
                  {item.accuracy < 50 ? (
                    <ArrowUpRight className="w-5 h-5 text-red-500" />
                  ) : (
                    <ArrowDownRight className="w-5 h-5 text-green-500" />
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-600 dark:text-gray-400 py-8">
              Need at least 3 attempts per topic to generate recommendations
            </p>
          )}
        </div>
      </div>

      {/* Performance Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-slide-up" style={{ animationDelay: '300ms' }}>
        <div className="card-gradient p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-xl">
              <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
              Best Performing Section
            </h4>
          </div>
          <p className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent mb-2">
            {getSectionAccuracy(topicHeatmapData, sampleQuestions).sort((a, b) => b.avg - a.avg)[0]?.section ?? 'N/A'}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Keep practicing to maintain this strength
          </p>
        </div>

        <div className="card-gradient p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-xl">
              <Target className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
              Focus Area
            </h4>
          </div>
          <p className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-500 bg-clip-text text-transparent mb-2">
            {getSectionAccuracy(topicHeatmapData, sampleQuestions).sort((a, b) => a.avg - b.avg)[0]?.section ?? 'N/A'}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Dedicate more time to improve this section
          </p>
        </div>
      </div>
    </div>
  );
}
