import { useMemo } from 'react';
import { storage } from '../utils/storage';
import { TopicPerformance } from '../types';
import { sampleQuestions } from '../data/questions';
import { Target, TrendingUp, TrendingDown, Clock, CheckCircle, Award } from 'lucide-react';

export default function PerformanceDashboard() {
  const attempts = storage.getAttempts();
  const sessions = storage.getSessions();

  const topicPerformance = useMemo(() => {
    const performanceMap: Record<string, TopicPerformance> = {};

    sampleQuestions.forEach(q => {
      const topicAttempts = attempts.filter(a => a.questionId === q.id);
      const correct = topicAttempts.filter(a => a.isCorrect).length;
      const total = topicAttempts.length;
      const avgTime = total > 0 ? topicAttempts.reduce((sum, a) => sum + a.timeSpent, 0) / total : 0;
      const lastAttempted = topicAttempts.length > 0 ? topicAttempts[topicAttempts.length - 1].timestamp : '';

      performanceMap[q.topic] = {
        topic: q.topic,
        section: q.section,
        totalAttempted: total,
        correct,
        accuracy: total > 0 ? (correct / total) * 100 : 0,
        averageTime: avgTime,
        lastAttempted,
      };
    });

    return Object.values(performanceMap).filter(p => p.totalAttempted > 0);
  }, [attempts]);

  const overallStats = useMemo(() => {
    const totalAttempted = attempts.length;
    const correct = attempts.filter(a => a.isCorrect).length;
    const accuracy = totalAttempted > 0 ? (correct / totalAttempted) * 100 : 0;
    const avgTime = totalAttempted > 0 ? attempts.reduce((sum, a) => sum + a.timeSpent, 0) / totalAttempted : 0;

    return {
      totalAttempted,
      correct,
      accuracy,
      avgTime,
    };
  }, [attempts]);

  const strongestTopics = useMemo(() => {
    return [...topicPerformance]
      .sort((a, b) => b.accuracy - a.accuracy)
      .slice(0, 3);
  }, [topicPerformance]);

  const weakestTopics = useMemo(() => {
    return [...topicPerformance]
      .filter(p => p.totalAttempted >= 3)
      .sort((a, b) => a.accuracy - b.accuracy)
      .slice(0, 3);
  }, [topicPerformance]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (attempts.length === 0) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary-100 to-accent-100 dark:from-primary-900/30 dark:to-accent-900/30 flex items-center justify-center">
          <Target className="w-12 h-12 text-primary-500 dark:text-primary-400" />
        </div>
        <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
          No performance data yet
        </h3>
        <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
          Start practicing questions to track your performance and unlock insights
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Overall Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card animate-slide-up" style={{ animationDelay: '0ms' }}>
          <div className="flex items-center space-x-2 mb-2">
            <CheckCircle className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Attempted
            </span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {overallStats.totalAttempted}
          </p>
        </div>

        <div className="stat-card animate-slide-up" style={{ animationDelay: '50ms' }}>
          <div className="flex items-center space-x-2 mb-2">
            <Award className="w-5 h-5 text-green-600 dark:text-green-400" />
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Accuracy
            </span>
          </div>
          <p className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent">
            {overallStats.accuracy.toFixed(1)}%
          </p>
        </div>

        <div className="stat-card animate-slide-up" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center space-x-2 mb-2">
            <Clock className="w-5 h-5 text-accent-600 dark:text-accent-400" />
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Avg Time
            </span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {formatTime(overallStats.avgTime)}
          </p>
        </div>

        <div className="stat-card animate-slide-up" style={{ animationDelay: '150ms' }}>
          <div className="flex items-center space-x-2 mb-2">
            <TrendingUp className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Sessions
            </span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {sessions.length}
          </p>
        </div>
      </div>

      {/* Strongest Topics */}
      <div className="card-gradient p-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-xl">
            <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            Strongest Topics
          </h3>
        </div>

        <div className="space-y-3">
          {strongestTopics.map((topic, index) => (
            <div
              key={topic.topic}
              className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border border-green-200/50 dark:border-green-700/50"
            >
              <div className="flex items-center space-x-4">
                <span className="flex items-center justify-center w-8 h-8 bg-green-500 text-white rounded-full font-semibold text-sm">
                  {index + 1}
                </span>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {topic.topic}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {topic.section} • {topic.totalAttempted} attempts
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {topic.accuracy.toFixed(1)}%
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {formatTime(topic.averageTime)}/q
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Weakest Topics */}
      <div className="card-gradient p-6 animate-slide-up" style={{ animationDelay: '250ms' }}>
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-xl">
            <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            Topics to Improve
          </h3>
        </div>

        <div className="space-y-3">
          {weakestTopics.length > 0 ? (
            weakestTopics.map((topic, index) => (
              <div
                key={topic.topic}
                className="flex items-center justify-between p-4 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 rounded-xl border border-red-200/50 dark:border-red-700/50"
              >
                <div className="flex items-center space-x-4">
                  <span className="flex items-center justify-center w-8 h-8 bg-red-500 text-white rounded-full font-semibold text-sm">
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {topic.topic}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {topic.section} • {topic.totalAttempted} attempts
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {topic.accuracy.toFixed(1)}%
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {formatTime(topic.averageTime)}/q
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-600 dark:text-gray-400 py-8">
              Need at least 3 attempts per topic to identify weak areas
            </p>
          )}
        </div>
      </div>

      {/* All Topics Performance */}
      <div className="card-gradient p-6 animate-slide-up" style={{ animationDelay: '300ms' }}>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Topic-wise Performance
        </h3>

        <div className="space-y-4">
          {topicPerformance
            .sort((a, b) => b.accuracy - a.accuracy)
            .map((topic) => (
              <div key={topic.topic} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {topic.topic}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {topic.correct}/{topic.totalAttempted} correct • {formatTime(topic.averageTime)}/q
                    </p>
                  </div>
                  <span className="text-lg font-bold text-gray-900 dark:text-white">
                    {topic.accuracy.toFixed(1)}%
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className={`progress-fill ${
                      topic.accuracy >= 80
                        ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                        : topic.accuracy >= 60
                        ? 'bg-gradient-to-r from-yellow-500 to-orange-500'
                        : 'bg-gradient-to-r from-red-500 to-orange-500'
                    }`}
                    style={{ width: `${topic.accuracy}%` }}
                  />
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Recent Sessions */}
      {sessions.length > 0 && (
        <div className="card-gradient p-6 animate-slide-up" style={{ animationDelay: '350ms' }}>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Recent Practice Sessions
          </h3>

          <div className="space-y-3">
            {sessions.slice(-5).reverse().map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50"
              >
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {session.topic}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {session.questions.length} questions • {new Date(session.startTime).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-primary-600 dark:text-primary-400">
                    {session.totalAccuracy.toFixed(1)}%
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {formatTime(session.averageTime)}/q
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
