import { MockTest } from '../types';
import { analytics } from '../utils/analytics';
import { Lightbulb, TrendingUp, AlertCircle, CheckCircle, Target } from 'lucide-react';

interface InsightsProps {
  mocks: MockTest[];
  goal: number;
}

export default function Insights({ mocks, goal }: InsightsProps) {
  const insights = analytics.getInsights(mocks);

  if (mocks.length === 0) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30 flex items-center justify-center">
          <Lightbulb className="w-12 h-12 text-yellow-500 dark:text-yellow-400" />
        </div>
        <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
          No insights yet
        </h3>
        <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
          Add at least 3 mock tests to unlock personalized insights and recommendations
        </p>
      </div>
    );
  }

  const latestPercentile = mocks[mocks.length - 1].percentile;
  const goalProgress = Math.min(100, (latestPercentile / goal) * 100);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Goal Progress */}
      <div className="bg-gradient-to-br from-primary-600 to-accent-600 rounded-2xl p-8 text-white shadow-lg shadow-primary-500/30 animate-slide-up" style={{ animationDelay: '0ms' }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-semibold">Goal Progress</h3>
              <p className="text-white/80 text-sm">Track your journey to {goal}%ile</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-4xl font-bold">
              {goalProgress.toFixed(0)}%
            </span>
          </div>
        </div>
        <div className="w-full bg-white/20 rounded-full h-4 mb-3 backdrop-blur-sm">
          <div
            className="bg-white h-4 rounded-full transition-all duration-700 ease-out shadow-lg"
            style={{ width: `${goalProgress}%` }}
          />
        </div>
        <p className="text-sm text-white/90 font-medium">
          {latestPercentile.toFixed(1)} / {goal} percentile
        </p>
      </div>

      {/* Key Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="insight-card group animate-slide-up" style={{ animationDelay: '50ms' }}>
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-xl">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <h4 className="font-semibold text-gray-900 dark:text-white">
              Strongest Section
            </h4>
          </div>
          <p className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent mb-2">
            {insights.strongestSection}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Keep leveraging your strength here
          </p>
        </div>

        <div className="insight-card group animate-slide-up" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-xl">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <h4 className="font-semibold text-gray-900 dark:text-white">
              Weakest Section
            </h4>
          </div>
          <p className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-500 bg-clip-text text-transparent mb-2">
            {insights.weakestSection}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Focus area for improvement
          </p>
        </div>
      </div>

      {/* Improvement Needed */}
      {insights.percentileToGoal > 0 && (
        <div className="insight-card group animate-slide-up" style={{ animationDelay: '150ms' }}>
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-xl">
              <TrendingUp className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <h4 className="font-semibold text-gray-900 dark:text-white">
              Improvement Needed
            </h4>
          </div>
          <p className="text-4xl font-bold bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent mb-3">
            +{insights.percentileToGoal.toFixed(1)}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            percentile points to reach your goal of {goal}
          </p>
        </div>
      )}

      {/* Personalized Insights */}
      <div className="card-gradient p-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl">
            <Lightbulb className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            Personalized Insights
          </h3>
        </div>
        <div className="space-y-4">
          {insights.messages.map((message, index) => (
            <div 
              key={index}
              className="flex items-start space-x-4 p-4 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-700/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50 hover:shadow-md transition-all duration-300 group"
            >
              <div className="w-3 h-3 bg-gradient-to-br from-primary-500 to-accent-500 rounded-full mt-1.5 flex-shrink-0 shadow-glow group-hover:shadow-glow-accent transition-shadow" />
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                {message}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-gradient-to-br from-primary-50 to-accent-50 dark:from-primary-900/20 dark:to-accent-900/20 rounded-2xl p-6 border border-primary-200/50 dark:border-primary-700/50 animate-slide-up" style={{ animationDelay: '250ms' }}>
        <h3 className="text-xl font-semibold text-primary-900 dark:text-primary-300 mb-6 flex items-center space-x-3">
          <span>🎯</span>
          <span>Recommendations</span>
        </h3>
        <ul className="space-y-4 text-sm text-primary-800 dark:text-primary-400">
          <li className="flex items-start space-x-3">
            <span className="text-primary-500 dark:text-primary-400 mt-0.5">•</span>
            <span className="leading-relaxed">
              {insights.weakestSection === 'VARC' && 
                'Focus on reading comprehension passages and vocabulary building. Practice 2-3 RC sets daily.'}
              {insights.weakestSection === 'DILR' && 
                'Practice puzzles and logical reasoning sets regularly. Start with easier sets and gradually increase difficulty.'}
              {insights.weakestSection === 'QA' && 
                'Strengthen your basics in arithmetic and algebra. Practice speed math and mental calculations.'}
            </span>
          </li>
          <li className="flex items-start space-x-3">
            <span className="text-primary-500 dark:text-primary-400 mt-0.5">•</span>
            <span className="leading-relaxed">
              Take mock tests consistently (at least 2 per week) to track progress
            </span>
          </li>
          <li className="flex items-start space-x-3">
            <span className="text-primary-500 dark:text-primary-400 mt-0.5">•</span>
            <span className="leading-relaxed">
              Analyze each mock thoroughly to identify patterns in your mistakes
            </span>
          </li>
          <li className="flex items-start space-x-3">
            <span className="text-primary-500 dark:text-primary-400 mt-0.5">•</span>
            <span className="leading-relaxed">
              Focus on time management - ensure you attempt all sections
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
