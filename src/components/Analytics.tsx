import { MockTest } from '../types';
import { analytics } from '../utils/analytics';
import { CHART_TOOLTIP_STYLE } from '../utils/constants';
import EmptyState from './EmptyState';
import { BarChart3 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface AnalyticsProps {
  mocks: MockTest[];
}

export default function Analytics({ mocks }: AnalyticsProps) {
  const sectionStats = analytics.getSectionStats(mocks);
  const improvement = analytics.getImprovementOverLast5(mocks);

  if (mocks.length === 0) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No analytics yet"
        description="Add mock tests to unlock detailed analytics and performance insights"
      />
    );
  }

  const percentileData = mocks.map((m, i) => ({
    name: `Mock ${i + 1}`,
    percentile: m.percentile,
  }));

  const sectionData = mocks.map((m, i) => ({
    name: `Mock ${i + 1}`,
    VARC: m.varcScore,
    DILR: m.dilrScore,
    QA: m.qaScore,
  }));

  const strongestSection = sectionStats.reduce((a, b) => 
    a.average > b.average ? a : b
  );
  const weakestSection = sectionStats.reduce((a, b) => 
    a.average < b.average ? a : b
  );

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="stat-card animate-slide-up" style={{ animationDelay: '0ms' }}>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
            Strongest Section
          </p>
          <p className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent">
            {strongestSection.section}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Avg: {strongestSection.average.toFixed(1)}
          </p>
        </div>
        <div className="stat-card animate-slide-up" style={{ animationDelay: '50ms' }}>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
            Weakest Section
          </p>
          <p className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-500 bg-clip-text text-transparent">
            {weakestSection.section}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Avg: {weakestSection.average.toFixed(1)}
          </p>
        </div>
        <div className="stat-card animate-slide-up" style={{ animationDelay: '100ms' }}>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
            Improvement (Last 5)
          </p>
          <p className={`text-3xl font-bold bg-gradient-to-r ${
            improvement >= 0 
              ? 'from-green-600 to-emerald-500' 
              : 'from-red-600 to-orange-500'
          } bg-clip-text text-transparent`}>
            {improvement >= 0 ? '+' : ''}{improvement.toFixed(1)}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            percentile points
          </p>
        </div>
      </div>

      {/* Percentile Progression Chart */}
      <div className="chart-container animate-slide-up" style={{ animationDelay: '150ms' }}>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Percentile Progression
        </h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={percentileData}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="stroke-gray-200 dark:stroke-gray-700" opacity={0.3} />
              <XAxis 
                dataKey="name" 
                stroke="currentColor"
                className="text-gray-500 dark:text-gray-400"
                fontSize={12}
                tick={{ fill: 'currentColor' }}
              />
              <YAxis 
                stroke="currentColor"
                className="text-gray-500 dark:text-gray-400"
                fontSize={12}
                domain={[0, 100]}
                tick={{ fill: 'currentColor' }}
              />
              <Tooltip {...CHART_TOOLTIP_STYLE} />
              <Line 
                type="monotone" 
                dataKey="percentile" 
                stroke="url(#gradient1)" 
                strokeWidth={3}
                dot={{ fill: '#0EA5E9', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#0EA5E9', strokeWidth: 3 }}
              />
              <defs>
                <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0EA5E9" />
                  <stop offset="100%" stopColor="#A855F7" />
                </linearGradient>
              </defs>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Section-wise Scores Chart */}
      <div className="chart-container animate-slide-up" style={{ animationDelay: '200ms' }}>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Section-wise Scores
        </h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sectionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="stroke-gray-200 dark:stroke-gray-700" opacity={0.3} />
              <XAxis 
                dataKey="name" 
                stroke="currentColor"
                className="text-gray-500 dark:text-gray-400"
                fontSize={12}
                tick={{ fill: 'currentColor' }}
              />
              <YAxis 
                stroke="currentColor"
                className="text-gray-500 dark:text-gray-400"
                fontSize={12}
                domain={[0, 100]}
                tick={{ fill: 'currentColor' }}
              />
              <Tooltip {...CHART_TOOLTIP_STYLE} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="VARC" 
                stroke="#10B981" 
                strokeWidth={3}
                dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#10B981', strokeWidth: 3 }}
              />
              <Line 
                type="monotone" 
                dataKey="DILR" 
                stroke="#F59E0B" 
                strokeWidth={3}
                dot={{ fill: '#F59E0B', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#F59E0B', strokeWidth: 3 }}
              />
              <Line 
                type="monotone" 
                dataKey="QA" 
                stroke="#EF4444" 
                strokeWidth={3}
                dot={{ fill: '#EF4444', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#EF4444', strokeWidth: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Section Trends */}
      <div className="card-gradient p-6 animate-slide-up" style={{ animationDelay: '250ms' }}>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Section Trends
        </h3>
        <div className="space-y-6">
          {sectionStats.map((stat) => (
            <div key={stat.section} className="group">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-gray-900 dark:text-white text-lg w-20">
                  {stat.section}
                </span>
                <div className="flex items-center space-x-3">
                  <span className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                    {stat.average.toFixed(1)}
                  </span>
                  <span className={`text-sm font-semibold px-3 py-1 rounded-full ${
                    stat.trend === 'improving' 
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' 
                      : stat.trend === 'declining'
                      ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}>
                    {stat.trend}
                  </span>
                </div>
              </div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-700 ease-out shadow-glow group-hover:shadow-glow-accent"
                  style={{ width: `${stat.average}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
