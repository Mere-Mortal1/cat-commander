import { MockTest } from '../types';
import { analytics } from '../utils/analytics';
import { TrendingUp, TrendingDown, Minus, Calendar, Trash2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  mocks: MockTest[];
  onDelete: (id: string) => void;
}

export default function Dashboard({ mocks, onDelete }: DashboardProps) {
  const stats = analytics.getOverallStats(mocks);
  const sectionStats = analytics.getSectionStats(mocks);

  if (mocks.length === 0) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary-100 to-accent-100 dark:from-primary-900/30 dark:to-accent-900/30 flex items-center justify-center">
          <Calendar className="w-12 h-12 text-primary-500 dark:text-primary-400" />
        </div>
        <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
          No mock tests yet
        </h3>
        <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
          Add your first mock test to start tracking your progress and unlock powerful insights
        </p>
      </div>
    );
  }

  const chartData = mocks.map((m, i) => ({
    name: `Mock ${i + 1}`,
    percentile: m.percentile,
    date: m.date,
  }));

  const getTrendIcon = (trend: string) => {
    if (trend === 'improving') return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (trend === 'declining') return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-gray-400" />;
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="stat-card animate-slide-up" style={{ animationDelay: '0ms' }}>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
            Total Mocks
          </p>
          <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
            {stats?.totalMocks || 0}
          </p>
        </div>
        <div className="stat-card animate-slide-up" style={{ animationDelay: '50ms' }}>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
            Best Percentile
          </p>
          <p className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent">
            {stats?.best.toFixed(1) || 0}
          </p>
        </div>
        <div className="stat-card animate-slide-up" style={{ animationDelay: '100ms' }}>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
            Average Percentile
          </p>
          <p className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
            {stats?.average.toFixed(1) || 0}
          </p>
        </div>
        <div className="stat-card animate-slide-up" style={{ animationDelay: '150ms' }}>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
            Latest Percentile
          </p>
          <p className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent">
            {stats?.latest.toFixed(1) || 0}
          </p>
        </div>
      </div>

      {/* Percentile Trend Chart */}
      <div className="chart-container animate-slide-up" style={{ animationDelay: '200ms' }}>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Percentile Trend
        </h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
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
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(0, 0, 0, 0.1)',
                  borderRadius: '12px',
                  color: '#1F2937',
                  boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
                }}
                itemStyle={{ color: '#1F2937' }}
                labelStyle={{ color: '#6B7280' }}
              />
              <Line 
                type="monotone" 
                dataKey="percentile" 
                stroke="url(#gradient)" 
                strokeWidth={3}
                dot={{ fill: '#0EA5E9', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#0EA5E9', strokeWidth: 3 }}
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0EA5E9" />
                  <stop offset="100%" stopColor="#A855F7" />
                </linearGradient>
              </defs>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Section-wise Performance */}
      <div className="card-gradient p-6 animate-slide-up" style={{ animationDelay: '250ms' }}>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Section-wise Performance
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sectionStats.map((stat) => (
            <div 
              key={stat.section}
              className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-700/50 rounded-2xl p-6 border border-gray-200/50 dark:border-gray-700/50 hover:shadow-lg transition-all duration-300 group"
            >
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-900 dark:text-white text-lg">
                  {stat.section}
                </h4>
                <div className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 group-hover:scale-110 transition-transform">
                  {getTrendIcon(stat.trend)}
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Average</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {stat.average.toFixed(1)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Best</span>
                  <span className="font-semibold text-green-600 dark:text-green-400">
                    {stat.best.toFixed(1)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Latest</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {stat.latest.toFixed(1)}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-gray-700">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Trend</span>
                  <span className={`font-semibold text-sm px-3 py-1 rounded-full ${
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
            </div>
          ))}
        </div>
      </div>

      {/* Recent Mocks List */}
      <div className="card-gradient p-6 animate-slide-up" style={{ animationDelay: '300ms' }}>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Recent Mock Tests
        </h3>
        <div className="space-y-4">
          {[...mocks].reverse().slice(0, 5).map((mock, index) => (
            <div 
              key={mock.id}
              className="flex items-center justify-between p-5 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-700/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50 hover:shadow-md transition-all duration-300 group"
              style={{ animationDelay: `${300 + index * 50}ms` }}
            >
              <div className="flex-1">
                <div className="flex items-center space-x-4 mb-2">
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                    {mock.date}
                  </span>
                  <span className="px-3 py-1 text-sm font-bold bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-full shadow-lg shadow-primary-500/30">
                    {mock.percentile.toFixed(1)}%ile
                  </span>
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
                  <span className="flex items-center space-x-1">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    <span>VARC: {mock.varcScore}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                    <span>DILR: {mock.dilrScore}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    <span>QA: {mock.qaScore}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                    <span>Overall: {mock.overallScore}</span>
                  </span>
                </div>
              </div>
              <button
                onClick={() => onDelete(mock.id)}
                className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all duration-200 opacity-0 group-hover:opacity-100"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
