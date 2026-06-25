import { useState, useEffect } from 'react';
import { Moon, Sun, Target, Plus, BarChart3, FileDown, FileUp, Trash2, BookOpen, TrendingUp, Flame } from 'lucide-react';
import { storage } from './utils/storage';
import { csv } from './utils/csv';
import { cn } from './utils/cn';
import { MockTest, Question } from './types';
import Dashboard from './components/Dashboard';
import AddMock from './components/AddMock';
import Analytics from './components/Analytics';
import Insights from './components/Insights';
import QuestionBank from './components/QuestionBank';
import PracticeMode from './components/PracticeMode';
import PerformanceDashboard from './components/PerformanceDashboard';
import PracticeAnalytics from './components/PracticeAnalytics';
import StudyStreak from './components/StudyStreak';

type Tab = 'dashboard' | 'add' | 'analytics' | 'insights' | 'questions' | 'performance' | 'practice-analytics' | 'streak';

function App() {
  const [mocks, setMocks] = useState<MockTest[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [goal, setGoal] = useState(99.9);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [practiceQuestions, setPracticeQuestions] = useState<Question[]>([]);
  const [isPracticeMode, setIsPracticeMode] = useState(false);

  useEffect(() => {
    setMocks(storage.getMocks());
    setGoal(storage.getGoal());
    
    // Check dark mode preference
    const isDark = localStorage.getItem('dark-mode') === 'true';
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('dark-mode', newMode.toString());
    document.documentElement.classList.toggle('dark');
  };

  const handleAddMock = (mock: Omit<MockTest, 'id'>) => {
    const newMock: MockTest = {
      ...mock,
      id: crypto.randomUUID(),
    };
    storage.addMock(newMock);
    setMocks([...mocks, newMock]);
    setActiveTab('dashboard');
  };

  const handleDeleteMock = (id: string) => {
    storage.deleteMock(id);
    setMocks(mocks.filter(m => m.id !== id));
  };

  const handleExport = () => {
    csv.download(mocks);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content !== 'string') {
        alert('Failed to read file contents.');
        return;
      }
      const result = csv.import(content);
      if (result.mocks.length > 0) {
        storage.setMocks(result.mocks);
        setMocks(result.mocks);
        if (result.skippedRows > 0) {
          alert(`Imported ${result.mocks.length} mocks. ${result.skippedRows} row(s) were skipped due to invalid data.`);
        }
      } else if (result.errors.length > 0) {
        alert(`Import failed: ${result.errors[0]}`);
      } else {
        alert('No valid mock data found in the CSV file.');
      }
    };
    reader.onerror = () => {
      alert('Failed to read the file. Please try again.');
      console.error('FileReader error:', reader.error);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleClearAll = () => {
    if (confirm('Are you sure you want to delete all mock data?')) {
      storage.clearAll();
      setMocks([]);
    }
  };

  const handleGoalChange = (newGoal: number) => {
    setGoal(newGoal);
    storage.setGoal(newGoal);
    setShowGoalModal(false);
  };

  const handleStartPractice = (questions: Question[]) => {
    setPracticeQuestions(questions);
    setIsPracticeMode(true);
  };

  const handleExitPractice = () => {
    setIsPracticeMode(false);
    setPracticeQuestions([]);
    setActiveTab('questions');
  };

  const handleCompletePractice = () => {
    setIsPracticeMode(false);
    setPracticeQuestions([]);
    setActiveTab('performance');
  };

  const tabs = [
    { id: 'dashboard' as Tab, label: 'Dashboard', icon: BarChart3 },
    { id: 'add' as Tab, label: 'Add Mock', icon: Plus },
    { id: 'analytics' as Tab, label: 'Mock Analytics', icon: BarChart3 },
    { id: 'insights' as Tab, label: 'Insights', icon: Target },
    { id: 'questions' as Tab, label: 'Question Bank', icon: BookOpen },
    { id: 'performance' as Tab, label: 'Performance', icon: TrendingUp },
    { id: 'practice-analytics' as Tab, label: 'Practice Analytics', icon: BarChart3 },
    { id: 'streak' as Tab, label: 'Study Streak', icon: Flame },
  ];

  const latestPercentile = mocks.length > 0 ? mocks[mocks.length - 1].percentile : 0;
  const goalProgress = Math.min(100, (latestPercentile / goal) * 100);

  return (
    <div className="min-h-screen transition-colors duration-300">
      {/* Premium Navigation */}
      <nav className="sticky top-0 z-40 backdrop-blur-xl bg-white/70 dark:bg-gray-900/70 border-b border-gray-200/50 dark:border-gray-700/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-lg shadow-primary-500/30">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  CAT Commander
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">Track. Analyze. Improve.</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowGoalModal(true)}
                className="p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-all duration-200 hover:scale-105"
                title="Set Goal"
              >
                <Target className="w-5 h-5" />
              </button>
              <button
                onClick={toggleDarkMode}
                className="p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-all duration-200 hover:scale-105"
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Goal Progress Bar */}
        {mocks.length > 0 && (
          <div className="mb-8 card-gradient p-8 animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                  Goal Tracker
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Track your progress to target percentile
                </p>
              </div>
              <button
                onClick={() => setShowGoalModal(true)}
                className="px-4 py-2 text-sm font-medium text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-xl transition-colors"
              >
                Edit Goal
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="text-center p-4 bg-gradient-to-br from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-700/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                  Target Percentile
                </p>
                <p className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
                  {goal}%ile
                </p>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-700/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                  Current Percentile
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {latestPercentile.toFixed(1)}%ile
                </p>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-700/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                  Gap Remaining
                </p>
                <p className={`text-3xl font-bold ${
                  goal - latestPercentile > 0 
                    ? 'bg-gradient-to-r from-orange-600 to-red-500 bg-clip-text text-transparent'
                    : 'bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent'
                }`}>
                  {goal - latestPercentile > 0 ? `+${(goal - latestPercentile).toFixed(1)}` : '0.0'}%ile
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Progress
                </span>
                <span className="text-sm font-bold text-gray-900 dark:text-white">
                  {goalProgress.toFixed(1)}%
                </span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill shadow-glow"
                  style={{ width: `${goalProgress}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex space-x-2 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl p-2 mb-8 border border-gray-200/50 dark:border-gray-700/50 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'nav-item whitespace-nowrap',
                  activeTab === tab.id ? 'nav-item-active' : 'nav-item-inactive'
                )}
              >
                <Icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 mb-8">
          <button
            onClick={handleExport}
            className="btn-secondary flex items-center space-x-2"
          >
            <FileDown className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <label className="btn-secondary flex items-center space-x-2 cursor-pointer">
            <FileUp className="w-4 h-4" />
            <span>Import CSV</span>
            <input type="file" accept=".csv" onChange={handleImport} className="hidden" />
          </label>
          {mocks.length > 0 && (
            <button
              onClick={handleClearAll}
              className="px-6 py-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-medium rounded-xl border border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/30 transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <div className="flex items-center space-x-2">
                <Trash2 className="w-4 h-4" />
                <span>Clear All</span>
              </div>
            </button>
          )}
        </div>

        {/* Tab Content */}
        <div className="animate-fade-in">
          {isPracticeMode ? (
            <PracticeMode
              questions={practiceQuestions}
              onComplete={handleCompletePractice}
              onExit={handleExitPractice}
            />
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <Dashboard mocks={mocks} onDelete={handleDeleteMock} />
              )}
              {activeTab === 'add' && <AddMock onAdd={handleAddMock} />}
              {activeTab === 'analytics' && <Analytics mocks={mocks} />}
              {activeTab === 'insights' && <Insights mocks={mocks} goal={goal} />}
              {activeTab === 'questions' && (
                <QuestionBank onStartPractice={handleStartPractice} />
              )}
              {activeTab === 'performance' && <PerformanceDashboard />}
              {activeTab === 'practice-analytics' && <PracticeAnalytics />}
              {activeTab === 'streak' && <StudyStreak />}
            </>
          )}
        </div>
      </div>

      {/* Goal Modal */}
      {showGoalModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
          <div className="card-gradient p-8 w-full max-w-md mx-4 animate-scale-in">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Set Goal Percentile
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
              Choose your target percentile to track your progress
            </p>
            <input
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={goal}
              onChange={(e) => setGoal(parseFloat(e.target.value) || 0)}
              className="input-field mb-6 text-lg font-semibold"
            />
            <div className="flex space-x-3">
              <button
                onClick={() => handleGoalChange(goal)}
                className="flex-1 btn-primary"
              >
                Save Goal
              </button>
              <button
                onClick={() => setShowGoalModal(false)}
                className="flex-1 btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
