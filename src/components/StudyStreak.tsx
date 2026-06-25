import { useMemo } from 'react';
import { storage } from '../utils/storage';
import { Flame, Calendar, TrendingUp, Award, Target } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function StudyStreak() {
  const streakData = storage.getStreakData();
  const attempts = storage.getAttempts();

  const weeklyChartData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const weekData = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toDateString();
      const dayName = days[date.getDay()];

      const dayAttempts = attempts.filter(a => 
        new Date(a.timestamp).toDateString() === dateStr
      ).length;

      weekData.push({
        day: dayName,
        questions: dayAttempts,
        date: dateStr,
      });
    }

    return weekData;
  }, [attempts]);

  const monthlyStreak = useMemo(() => {
    const calendar = [];
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();

    for (let i = 0; i < firstDay; i++) {
      calendar.push({ day: null, questions: 0, isToday: false });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateStr = date.toDateString();
      const dayAttempts = attempts.filter(a => 
        new Date(a.timestamp).toDateString() === dateStr
      ).length;

      calendar.push({
        day,
        questions: dayAttempts,
        isToday: date.toDateString() === today.toDateString(),
      });
    }

    return calendar;
  }, [attempts]);

  const getActivityColor = (questions: number) => {
    if (questions === 0) return 'bg-gray-100 dark:bg-gray-800';
    if (questions <= 5) return 'bg-green-200 dark:bg-green-900/40';
    if (questions <= 10) return 'bg-green-400 dark:bg-green-700/60';
    if (questions <= 20) return 'bg-green-500 dark:bg-green-600/80';
    return 'bg-green-600 dark:bg-green-500';
  };

  const getStreakMessage = () => {
    if (streakData.currentStreak === 0) return 'Start your streak today!';
    if (streakData.currentStreak < 7) return 'Keep going! Build your habit.';
    if (streakData.currentStreak < 30) return 'Great consistency! Keep it up.';
    if (streakData.currentStreak < 100) return 'Amazing dedication!';
    return 'You\'re unstoppable! 🚀';
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Streak Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="stat-card animate-slide-up" style={{ animationDelay: '0ms' }}>
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-orange-400 to-red-500 rounded-xl">
              <Flame className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Current Streak
              </p>
              <p className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-red-500 bg-clip-text text-transparent">
                {streakData.currentStreak} days
              </p>
            </div>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {getStreakMessage()}
          </p>
        </div>

        <div className="stat-card animate-slide-up" style={{ animationDelay: '50ms' }}>
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl">
              <Award className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Longest Streak
              </p>
              <p className="text-3xl font-bold bg-gradient-to-r from-yellow-600 to-orange-500 bg-clip-text text-transparent">
                {streakData.longestStreak} days
              </p>
            </div>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {streakData.currentStreak === streakData.longestStreak 
              ? 'You\'re at your peak!' 
              : `${streakData.longestStreak - streakData.currentStreak} days to beat your record`}
          </p>
        </div>

        <div className="stat-card animate-slide-up" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl">
              <Target className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Today's Progress
              </p>
              <p className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-accent-500 bg-clip-text text-transparent">
                {streakData.questionsSolvedToday}
              </p>
            </div>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            questions solved today
          </p>
        </div>
      </div>

      {/* Weekly Progress Chart */}
      <div className="card-gradient p-6 animate-slide-up" style={{ animationDelay: '150ms' }}>
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-xl">
            <TrendingUp className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
              Weekly Progress
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Questions solved over the last 7 days
            </p>
          </div>
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weeklyChartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
              <XAxis 
                dataKey="day" 
                className="text-gray-600 dark:text-gray-400"
                stroke="currentColor"
              />
              <YAxis 
                className="text-gray-600 dark:text-gray-400"
                stroke="currentColor"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.75rem',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                }}
                itemStyle={{ color: '#1f2937' }}
              />
              <Line 
                type="monotone" 
                dataKey="questions" 
                stroke="url(#gradient)" 
                strokeWidth={3}
                dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
              />
              <defs>
                <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.2} />
                </linearGradient>
              </defs>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Monthly Calendar Heatmap */}
      <div className="card-gradient p-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-accent-100 dark:bg-accent-900/30 rounded-xl">
            <Calendar className="w-5 h-5 text-accent-600 dark:text-accent-400" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
              Monthly Activity
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Your study consistency this month
            </p>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-4">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center text-xs font-medium text-gray-600 dark:text-gray-400">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {monthlyStreak.map((cell, index) => (
            <div
              key={index}
              className={`aspect-square rounded-lg flex items-center justify-center text-xs font-medium transition-all hover:scale-110 ${
                cell.day === null
                  ? 'bg-transparent'
                  : `${getActivityColor(cell.questions)} ${cell.isToday ? 'ring-2 ring-primary-500 ring-offset-2 dark:ring-offset-gray-900' : ''}`
              }`}
              title={cell.day ? `${cell.questions} questions` : ''}
            >
              {cell.day && (
                <span className={cell.questions > 0 ? 'text-white' : 'text-gray-400'}>
                  {cell.day}
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center space-x-4 mt-6 text-xs">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded bg-gray-100 dark:bg-gray-800" />
            <span className="text-gray-600 dark:text-gray-400">0</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded bg-green-200 dark:bg-green-900/40" />
            <span className="text-gray-600 dark:text-gray-400">1-5</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded bg-green-400 dark:bg-green-700/60" />
            <span className="text-gray-600 dark:text-gray-400">6-10</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded bg-green-500 dark:bg-green-600/80" />
            <span className="text-gray-600 dark:text-gray-400">11-20</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded bg-green-600 dark:bg-green-500" />
            <span className="text-gray-600 dark:text-gray-400">20+</span>
          </div>
        </div>
      </div>

      {/* Motivation Card */}
      <div className="bg-gradient-to-br from-primary-600 to-accent-600 rounded-2xl p-8 text-white shadow-lg shadow-primary-500/30 animate-slide-up" style={{ animationDelay: '250ms' }}>
        <div className="flex items-center space-x-4">
          <div className="p-4 bg-white/20 rounded-xl backdrop-blur-sm">
            <Flame className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-2xl font-bold mb-2">
              {streakData.currentStreak >= 30 ? 'Incredible Consistency!' : 
               streakData.currentStreak >= 7 ? 'Building a Great Habit!' :
               streakData.currentStreak >= 1 ? 'Good Start!' : 'Ready to Begin?'}
            </h3>
            <p className="text-white/90">
              {streakData.currentStreak === 0 
                ? 'Start practicing today to build your study streak and achieve your CAT goals!'
                : `You've solved ${attempts.length} questions with a ${streakData.currentStreak}-day streak. Keep pushing towards your target percentile!`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
