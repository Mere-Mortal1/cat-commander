import { useState, useMemo } from 'react';
import { MockTest, SectionStats } from '../types';
import { analytics } from '../utils/analytics';
import {
  Trophy,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Minus,
  Target,
  Lightbulb,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Cell,
} from 'recharts';

interface MockResultsDiagnosisProps {
  mocks: MockTest[];
  goal: number;
}

const SECTION_FULL_NAMES: Record<string, string> = {
  VARC: 'Verbal Ability & Reading Comprehension',
  DILR: 'Data Interpretation & Logical Reasoning',
  QA: 'Quantitative Ability',
};

const SECTION_COLORS: Record<string, { gradient: string; bg: string; text: string; bar: string }> = {
  VARC: {
    gradient: 'from-green-600 to-emerald-500',
    bg: 'bg-green-100 dark:bg-green-900/30',
    text: 'text-green-600 dark:text-green-400',
    bar: '#10B981',
  },
  DILR: {
    gradient: 'from-yellow-600 to-orange-500',
    bg: 'bg-yellow-100 dark:bg-yellow-900/30',
    text: 'text-yellow-600 dark:text-yellow-400',
    bar: '#F59E0B',
  },
  QA: {
    gradient: 'from-red-600 to-pink-500',
    bg: 'bg-red-100 dark:bg-red-900/30',
    text: 'text-red-600 dark:text-red-400',
    bar: '#EF4444',
  },
};

function getSectionScore(mock: MockTest, section: string): number {
  if (section === 'VARC') return mock.varcScore;
  if (section === 'DILR') return mock.dilrScore;
  return mock.qaScore;
}

function getPercentileGrade(percentile: number): { label: string; color: string } {
  if (percentile >= 99) return { label: 'Exceptional', color: 'from-purple-600 to-pink-500' };
  if (percentile >= 95) return { label: 'Excellent', color: 'from-green-600 to-emerald-500' };
  if (percentile >= 90) return { label: 'Very Good', color: 'from-blue-600 to-cyan-500' };
  if (percentile >= 80) return { label: 'Good', color: 'from-primary-600 to-accent-600' };
  if (percentile >= 70) return { label: 'Above Average', color: 'from-yellow-600 to-orange-500' };
  if (percentile >= 50) return { label: 'Average', color: 'from-orange-600 to-red-500' };
  return { label: 'Needs Improvement', color: 'from-red-600 to-red-700' };
}

function generateRecommendations(
  mock: MockTest,
  sectionStats: SectionStats[],
  weakest: string,
  strongest: string,
  historicalAvg: Record<string, number>,
  goal: number,
): string[] {
  const recommendations: string[] = [];
  const sections = ['VARC', 'DILR', 'QA'] as const;

  const weakestScore = getSectionScore(mock, weakest);
  const strongestScore = getSectionScore(mock, strongest);
  const scoreDiff = strongestScore - weakestScore;

  if (scoreDiff > 20) {
    recommendations.push(
      `Your ${weakest} score (${weakestScore}) is ${scoreDiff.toFixed(1)} points behind ${strongest} (${strongestScore}). Balancing sections is critical for CAT — allocate 40% of daily study time to ${weakest}.`,
    );
  }

  for (const section of sections) {
    const score = getSectionScore(mock, section);
    const avg = historicalAvg[section];
    const diff = score - avg;

    if (diff < -5) {
      recommendations.push(
        `${section} scored ${score.toFixed(1)} — that's ${Math.abs(diff).toFixed(1)} points below your average of ${avg.toFixed(1)}. Review this mock's ${section} questions to identify whether this was a difficulty spike or preparation gap.`,
      );
    } else if (diff > 5) {
      recommendations.push(
        `${section} scored ${score.toFixed(1)} — ${diff.toFixed(1)} points above your average. Great performance! Analyze what went well to replicate it.`,
      );
    }
  }

  const stat = sectionStats.find(s => s.section === weakest);
  if (stat) {
    if (weakest === 'VARC') {
      if (stat.trend === 'declining') {
        recommendations.push(
          'VARC is declining. Prioritize daily RC practice: read 2-3 passages from diverse sources (economics, philosophy, science) and attempt 1 full RC set timed at 10 minutes.',
        );
      } else {
        recommendations.push(
          'To boost VARC: practice Para Jumbles and Odd One Out daily (15 min), and read 1 long-form article for comprehension speed.',
        );
      }
    } else if (weakest === 'DILR') {
      if (stat.trend === 'declining') {
        recommendations.push(
          'DILR is declining. Focus on set-based practice: solve 2 complete DILR sets daily under time pressure (15 min per set). Start with easier sets and progress to CAT-level.',
        );
      } else {
        recommendations.push(
          'To boost DILR: practice arrangement and scheduling puzzles daily. Focus on reading the full data before jumping to questions — many errors come from missed constraints.',
        );
      }
    } else {
      if (stat.trend === 'declining') {
        recommendations.push(
          'QA is declining. Revisit fundamentals in Arithmetic and Algebra — these account for 50%+ of QA questions. Practice 20 problems daily with a focus on speed and accuracy.',
        );
      } else {
        recommendations.push(
          'To boost QA: practice mental math and shortcut techniques. Focus on Number System and Modern Math for quick wins — these topics have high accuracy potential.',
        );
      }
    }
  }

  const percentileGap = goal - mock.percentile;
  if (percentileGap > 0) {
    if (percentileGap > 10) {
      recommendations.push(
        `You're ${percentileGap.toFixed(1)} percentile points from your goal of ${goal}%ile. Focus on eliminating errors in your strongest section (${strongest}) while building fundamentals in ${weakest}.`,
      );
    } else if (percentileGap > 3) {
      recommendations.push(
        `You're ${percentileGap.toFixed(1)} percentile points from your goal. At this stage, reducing silly mistakes and improving time management will yield the biggest gains.`,
      );
    } else {
      recommendations.push(
        `You're only ${percentileGap.toFixed(1)} points from your goal of ${goal}%ile! Focus on consistency — maintain your ${strongest} performance and push ${weakest} up by even 2-3 marks.`,
      );
    }
  } else {
    recommendations.push(
      `You've surpassed your goal of ${goal}%ile! Consider setting a stretch target. Continue diversifying practice to maintain this level.`,
    );
  }

  const totalScore = mock.overallScore;
  if (totalScore > 0) {
    const maxPossible = 300;
    const attemptRate = (totalScore / maxPossible) * 100;
    if (attemptRate < 50) {
      recommendations.push(
        'Your overall score suggests a low attempt rate. In CAT, attempting 60-70% of questions with high accuracy typically outperforms attempting everything. Focus on question selection strategy.',
      );
    }
  }

  return recommendations;
}

export default function MockResultsDiagnosis({ mocks, goal }: MockResultsDiagnosisProps) {
  const [selectedMockId, setSelectedMockId] = useState<string | null>(null);

  const selectedMock = useMemo(() => {
    if (mocks.length === 0) return null;
    if (selectedMockId) return mocks.find(m => m.id === selectedMockId) ?? mocks[mocks.length - 1];
    return mocks[mocks.length - 1];
  }, [mocks, selectedMockId]);

  const sectionStats = useMemo(() => analytics.getSectionStats(mocks), [mocks]);
  const overallStats = useMemo(() => analytics.getOverallStats(mocks), [mocks]);
  const improvement = useMemo(() => analytics.getImprovementOverLast5(mocks), [mocks]);

  const historicalAvg = useMemo(() => {
    const avg: Record<string, number> = { VARC: 0, DILR: 0, QA: 0 };
    if (mocks.length === 0) return avg;
    avg.VARC = mocks.reduce((s, m) => s + m.varcScore, 0) / mocks.length;
    avg.DILR = mocks.reduce((s, m) => s + m.dilrScore, 0) / mocks.length;
    avg.QA = mocks.reduce((s, m) => s + m.qaScore, 0) / mocks.length;
    return avg;
  }, [mocks]);

  if (mocks.length === 0 || !selectedMock) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary-100 to-accent-100 dark:from-primary-900/30 dark:to-accent-900/30 flex items-center justify-center">
          <Target className="w-12 h-12 text-primary-500 dark:text-primary-400" />
        </div>
        <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
          No mock tests to diagnose
        </h3>
        <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
          Add your first mock test to unlock detailed results diagnosis and personalized recommendations
        </p>
      </div>
    );
  }

  const sections = ['VARC', 'DILR', 'QA'] as const;
  const sectionScores = sections.map(s => ({
    section: s,
    score: getSectionScore(selectedMock, s),
    average: historicalAvg[s],
    delta: getSectionScore(selectedMock, s) - historicalAvg[s],
  }));

  const sortedByScore = [...sectionScores].sort((a, b) => b.score - a.score);
  const strongest = sortedByScore[0];
  const weakest = sortedByScore[sortedByScore.length - 1];

  const grade = getPercentileGrade(selectedMock.percentile);

  const radarData = sectionScores.map(s => ({
    section: s.section,
    score: s.score,
    average: s.average,
  }));

  const comparisonData = sectionScores.map(s => ({
    section: s.section,
    'This Mock': s.score,
    'Your Average': parseFloat(s.average.toFixed(1)),
  }));

  const recommendations = generateRecommendations(
    selectedMock,
    sectionStats,
    weakest.section,
    strongest.section,
    historicalAvg,
    goal,
  );

  const selectedIndex = mocks.findIndex(m => m.id === selectedMock.id);

  const getTrendIcon = (trend: string) => {
    if (trend === 'improving') return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (trend === 'declining') return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-gray-400" />;
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Mock Selector */}
      <div className="card-gradient p-4 animate-slide-up">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-1">
              Mock Results & Diagnosis
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Detailed analysis with actionable recommendations
            </p>
          </div>
          <div className="relative">
            <select
              value={selectedMock.id}
              onChange={(e) => setSelectedMockId(e.target.value)}
              className="input-field pr-10 appearance-none cursor-pointer min-w-[200px]"
            >
              {[...mocks].reverse().map((m, i) => (
                <option key={m.id} value={m.id}>
                  Mock {mocks.length - i} — {m.date}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Overall Score & Percentile Hero Card */}
      <div
        className="bg-gradient-to-br from-primary-600 to-accent-600 rounded-2xl p-8 text-white shadow-lg shadow-primary-500/30 animate-slide-up"
        style={{ animationDelay: '50ms' }}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          <div className="text-center md:text-left">
            <p className="text-sm font-medium text-white/80 mb-2">Overall Score</p>
            <p className="text-5xl font-bold mb-1">{selectedMock.overallScore}</p>
            <p className="text-sm text-white/70">out of 300</p>
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-white/80 mb-2">Percentile</p>
            <p className="text-5xl font-bold mb-1">{selectedMock.percentile.toFixed(1)}</p>
            <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium">
              {grade.label}
            </span>
          </div>
          <div className="text-center md:text-right">
            <p className="text-sm font-medium text-white/80 mb-2">Mock #{selectedIndex + 1}</p>
            <p className="text-2xl font-bold mb-1">{selectedMock.date}</p>
            {overallStats && (
              <p className="text-sm text-white/70">
                Best: {overallStats.best.toFixed(1)}%ile &middot; Avg: {overallStats.average.toFixed(1)}%ile
              </p>
            )}
          </div>
        </div>

        {/* Score Progress Bar */}
        <div className="mt-8 space-y-2">
          <div className="flex justify-between text-sm text-white/80">
            <span>Score Progress</span>
            <span>{((selectedMock.overallScore / 300) * 100).toFixed(0)}%</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-3 backdrop-blur-sm">
            <div
              className="bg-white h-3 rounded-full transition-all duration-700 ease-out shadow-lg"
              style={{ width: `${Math.min(100, (selectedMock.overallScore / 300) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Section-wise Performance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {sectionScores.map((s, i) => {
          const isStrongest = s.section === strongest.section;
          const isWeakest = s.section === weakest.section;
          const colors = SECTION_COLORS[s.section];
          const stat = sectionStats.find(st => st.section === s.section);

          return (
            <div
              key={s.section}
              className={`stat-card relative animate-slide-up ${
                isStrongest
                  ? 'ring-2 ring-green-500/50 dark:ring-green-400/50'
                  : isWeakest
                  ? 'ring-2 ring-red-500/50 dark:ring-red-400/50'
                  : ''
              }`}
              style={{ animationDelay: `${100 + i * 50}ms` }}
            >
              {/* Badge */}
              {(isStrongest || isWeakest) && (
                <div
                  className={`absolute -top-3 left-4 px-3 py-1 rounded-full text-xs font-bold text-white shadow-lg ${
                    isStrongest
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                      : 'bg-gradient-to-r from-red-500 to-orange-500'
                  }`}
                >
                  <div className="flex items-center space-x-1">
                    {isStrongest ? <Trophy className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                    <span>{isStrongest ? 'Strongest' : 'Weakest'}</span>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between mb-4 mt-1">
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {s.section}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {SECTION_FULL_NAMES[s.section]}
                  </p>
                </div>
                {stat && (
                  <div className={`p-2 rounded-lg ${colors.bg}`}>
                    {getTrendIcon(stat.trend)}
                  </div>
                )}
              </div>

              <p className={`text-4xl font-bold bg-gradient-to-r ${colors.gradient} bg-clip-text text-transparent mb-4`}>
                {s.score.toFixed(1)}
              </p>

              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600 dark:text-gray-400">vs Your Average</span>
                  <span
                    className={`font-semibold flex items-center space-x-1 ${
                      s.delta >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {s.delta >= 0 ? (
                      <ArrowUpRight className="w-3 h-3" />
                    ) : (
                      <ArrowDownRight className="w-3 h-3" />
                    )}
                    <span>
                      {s.delta >= 0 ? '+' : ''}
                      {s.delta.toFixed(1)}
                    </span>
                  </span>
                </div>

                {stat && (
                  <>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Best Score</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {stat.best.toFixed(1)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm pt-2 border-t border-gray-200 dark:border-gray-700">
                      <span className="text-gray-600 dark:text-gray-400">Trend</span>
                      <span
                        className={`font-semibold text-xs px-3 py-1 rounded-full ${
                          stat.trend === 'improving'
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                            : stat.trend === 'declining'
                            ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                        }`}
                      >
                        {stat.trend}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Score bar */}
              <div className="mt-4">
                <div className="progress-bar">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out bg-gradient-to-r ${colors.gradient}`}
                    style={{ width: `${Math.min(100, s.score)}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar Chart */}
        <div
          className="chart-container animate-slide-up"
          style={{ animationDelay: '250ms' }}
        >
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Section Balance
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="currentColor" className="stroke-gray-200 dark:stroke-gray-700" />
                <PolarAngleAxis
                  dataKey="section"
                  tick={{ fill: 'currentColor', fontSize: 14, fontWeight: 600 }}
                  className="text-gray-700 dark:text-gray-300"
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tick={{ fill: 'currentColor', fontSize: 10 }}
                  className="text-gray-400 dark:text-gray-500"
                />
                <Radar
                  name="This Mock"
                  dataKey="score"
                  stroke="#0EA5E9"
                  fill="#0EA5E9"
                  fillOpacity={0.3}
                  strokeWidth={2}
                />
                <Radar
                  name="Your Average"
                  dataKey="average"
                  stroke="#A855F7"
                  fill="#A855F7"
                  fillOpacity={0.1}
                  strokeWidth={2}
                  strokeDasharray="5 5"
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
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center space-x-6 mt-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-[#0EA5E9]" />
              <span className="text-gray-600 dark:text-gray-400">This Mock</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-[#A855F7] opacity-60" />
              <span className="text-gray-600 dark:text-gray-400">Your Average</span>
            </div>
          </div>
        </div>

        {/* Comparison Bar Chart */}
        <div
          className="chart-container animate-slide-up"
          style={{ animationDelay: '300ms' }}
        >
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Score vs Average
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} barGap={4}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="currentColor"
                  className="stroke-gray-200 dark:stroke-gray-700"
                  opacity={0.3}
                />
                <XAxis
                  dataKey="section"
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
                />
                <Bar dataKey="This Mock" radius={[6, 6, 0, 0]} barSize={32}>
                  {comparisonData.map((entry) => (
                    <Cell key={entry.section} fill={SECTION_COLORS[entry.section].bar} />
                  ))}
                </Bar>
                <Bar dataKey="Your Average" fill="#A855F7" radius={[6, 6, 0, 0]} barSize={32} opacity={0.4} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Strongest & Weakest Highlight */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          className="insight-card group animate-slide-up"
          style={{ animationDelay: '350ms' }}
        >
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-xl">
              <Trophy className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <h4 className="font-semibold text-gray-900 dark:text-white">
              Strongest Section
            </h4>
          </div>
          <p className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent mb-1">
            {strongest.section}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
            {SECTION_FULL_NAMES[strongest.section]}
          </p>
          <div className="flex items-center space-x-4 text-sm">
            <span className="text-gray-600 dark:text-gray-400">
              Score: <span className="font-semibold text-gray-900 dark:text-white">{strongest.score.toFixed(1)}</span>
            </span>
            <span className="text-gray-600 dark:text-gray-400">
              Avg: <span className="font-semibold text-gray-900 dark:text-white">{strongest.average.toFixed(1)}</span>
            </span>
            <span
              className={`font-semibold ${
                strongest.delta >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}
            >
              {strongest.delta >= 0 ? '+' : ''}
              {strongest.delta.toFixed(1)} vs avg
            </span>
          </div>
        </div>

        <div
          className="insight-card group animate-slide-up"
          style={{ animationDelay: '400ms' }}
        >
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-xl">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <h4 className="font-semibold text-gray-900 dark:text-white">
              Weakest Section
            </h4>
          </div>
          <p className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-500 bg-clip-text text-transparent mb-1">
            {weakest.section}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
            {SECTION_FULL_NAMES[weakest.section]}
          </p>
          <div className="flex items-center space-x-4 text-sm">
            <span className="text-gray-600 dark:text-gray-400">
              Score: <span className="font-semibold text-gray-900 dark:text-white">{weakest.score.toFixed(1)}</span>
            </span>
            <span className="text-gray-600 dark:text-gray-400">
              Avg: <span className="font-semibold text-gray-900 dark:text-white">{weakest.average.toFixed(1)}</span>
            </span>
            <span
              className={`font-semibold ${
                weakest.delta >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}
            >
              {weakest.delta >= 0 ? '+' : ''}
              {weakest.delta.toFixed(1)} vs avg
            </span>
          </div>
        </div>
      </div>

      {/* Improvement Snapshot */}
      <div
        className="card-gradient p-6 animate-slide-up"
        style={{ animationDelay: '450ms' }}
      >
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Performance Snapshot
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gradient-to-br from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-700/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Total Mocks</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{mocks.length}</p>
          </div>
          <div className="text-center p-4 bg-gradient-to-br from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-700/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Goal Gap</p>
            <p
              className={`text-3xl font-bold bg-gradient-to-r ${
                goal - selectedMock.percentile > 0
                  ? 'from-orange-600 to-red-500'
                  : 'from-green-600 to-emerald-500'
              } bg-clip-text text-transparent`}
            >
              {goal - selectedMock.percentile > 0
                ? `${(goal - selectedMock.percentile).toFixed(1)}`
                : '0.0'}
            </p>
          </div>
          <div className="text-center p-4 bg-gradient-to-br from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-700/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Last 5 Trend</p>
            <p
              className={`text-3xl font-bold bg-gradient-to-r ${
                improvement >= 0 ? 'from-green-600 to-emerald-500' : 'from-red-600 to-orange-500'
              } bg-clip-text text-transparent`}
            >
              {improvement >= 0 ? '+' : ''}
              {improvement.toFixed(1)}
            </p>
          </div>
          <div className="text-center p-4 bg-gradient-to-br from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-700/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Section Gap</p>
            <p className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
              {(strongest.score - weakest.score).toFixed(1)}
            </p>
          </div>
        </div>
      </div>

      {/* Actionable Recommendations */}
      <div
        className="card-gradient p-6 animate-slide-up"
        style={{ animationDelay: '500ms' }}
      >
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl">
            <Lightbulb className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
              Actionable Recommendations
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Personalized next steps based on this mock's results
            </p>
          </div>
        </div>
        <div className="space-y-4">
          {recommendations.map((rec, index) => (
            <div
              key={index}
              className="flex items-start space-x-4 p-4 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-700/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50 hover:shadow-md transition-all duration-300 group"
            >
              <div className="flex items-center justify-center w-7 h-7 bg-gradient-to-br from-primary-500 to-accent-500 rounded-full flex-shrink-0 mt-0.5 shadow-glow group-hover:shadow-glow-accent transition-shadow">
                <span className="text-xs font-bold text-white">{index + 1}</span>
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                {rec}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
