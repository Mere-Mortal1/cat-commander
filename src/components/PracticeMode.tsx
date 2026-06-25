import { useState, useEffect } from 'react';
import { Question, QuestionAttempt } from '../types';
import { storage } from '../utils/storage';
import { Clock, CheckCircle, XCircle, ArrowRight, ArrowLeft, Lightbulb } from 'lucide-react';

const DIFFICULTY_COLORS: Record<string, string> = {
  Easy: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  Medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  Hard: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

interface PracticeModeProps {
  questions: Question[];
  onComplete: () => void;
  onExit: () => void;
}

export default function PracticeMode({ questions, onComplete, onExit }: PracticeModeProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [attempts, setAttempts] = useState<QuestionAttempt[]>([]);
  const [sessionStartTime] = useState(new Date().toISOString());

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;
  const isCorrect = selectedAnswer === currentQuestion.correctAnswer;

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = () => {
    if (selectedAnswer === null) return;

    const attempt: QuestionAttempt = {
      id: Date.now().toString(),
      questionId: currentQuestion.id,
      selectedAnswer,
      isCorrect,
      timeSpent: timeElapsed,
      timestamp: new Date().toISOString(),
    };

    setAttempts(prev => [...prev, attempt]);
    storage.addAttempt(attempt);
    setShowExplanation(true);

    // Update streak
    storage.updateStreak(1);
  };

  const handleNext = () => {
    if (isLastQuestion) {
      // Save session
      const correctCount = attempts.filter(a => a.isCorrect).length;
      const totalTime = attempts.reduce((sum, a) => sum + a.timeSpent, 0);
      const session = {
        id: Date.now().toString(),
        topic: currentQuestion.topic,
        questions: attempts,
        startTime: sessionStartTime,
        endTime: new Date().toISOString(),
        totalAccuracy: attempts.length > 0 ? (correctCount / attempts.length) * 100 : 0,
        averageTime: attempts.length > 0 ? totalTime / attempts.length : 0,
      };
      storage.addSession(session);
      onComplete();
    } else {
      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
      setTimeElapsed(0);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
      setTimeElapsed(0);
    }
  };

  const handleExit = () => {
    if (attempts.length > 0) {
      const correctCount = attempts.filter(a => a.isCorrect).length;
      const totalTime = attempts.reduce((sum, a) => sum + a.timeSpent, 0);
      const session = {
        id: Date.now().toString(),
        topic: currentQuestion.topic,
        questions: attempts,
        startTime: sessionStartTime,
        endTime: new Date().toISOString(),
        totalAccuracy: (correctCount / attempts.length) * 100,
        averageTime: totalTime / attempts.length,
      };
      storage.addSession(session);
    }
    onExit();
  };

  if (questions.length === 0) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <p className="text-gray-600 dark:text-gray-400">No questions available</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={handleExit}
            className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
          >
            Exit
          </button>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Question {currentIndex + 1} of {questions.length}
          </div>
        </div>
        <div className="flex items-center space-x-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-xl">
          <Clock className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          <span className="text-sm font-mono text-gray-900 dark:text-white">
            {formatTime(timeElapsed)}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="progress-bar">
        <div
          className="progress-fill shadow-glow"
          style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="card-gradient p-6 md:p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <span
              className={`inline-block px-3 py-1 text-xs font-medium rounded-lg mb-3 ${DIFFICULTY_COLORS[currentQuestion.difficulty]}`}
            >
              {currentQuestion.difficulty}
            </span>
            <h3 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white mb-2">
              {currentQuestion.topic}
            </h3>
          </div>
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {currentQuestion.section}
          </span>
        </div>

        <p className="text-base md:text-lg text-gray-700 dark:text-gray-300 leading-relaxed mb-8 whitespace-pre-line">
          {currentQuestion.question}
        </p>

        {/* Options */}
        <div className="space-y-3 mb-6">
          {currentQuestion.options.map((option, index) => {
            let optionClass = 'input-field cursor-pointer transition-all';
            
            if (showExplanation) {
              if (index === currentQuestion.correctAnswer) {
                optionClass += ' bg-green-50 dark:bg-green-900/20 border-green-500 dark:border-green-400';
              } else if (index === selectedAnswer && !isCorrect) {
                optionClass += ' bg-red-50 dark:bg-red-900/20 border-red-500 dark:border-red-400';
              }
            } else if (selectedAnswer === index) {
              optionClass += ' ring-2 ring-primary-500 border-primary-500';
            }

            return (
              <button
                key={index}
                onClick={() => !showExplanation && setSelectedAnswer(index)}
                disabled={showExplanation}
                className={optionClass}
              >
                <div className="flex items-center space-x-3">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span className="flex-1 text-left">{option}</span>
                  {showExplanation && index === currentQuestion.correctAnswer && (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  )}
                  {showExplanation && index === selectedAnswer && !isCorrect && (
                    <XCircle className="w-5 h-5 text-red-500" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Explanation */}
        {showExplanation && (
          <div className="p-4 bg-gradient-to-br from-primary-50 to-accent-50 dark:from-primary-900/20 dark:to-accent-900/20 rounded-xl border border-primary-200/50 dark:border-primary-700/50 animate-fade-in">
            <div className="flex items-center space-x-2 mb-2">
              <Lightbulb className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              <span className="font-semibold text-primary-900 dark:text-primary-300">
                Explanation
              </span>
            </div>
            <p className="text-sm text-primary-800 dark:text-primary-400 leading-relaxed">
              {currentQuestion.explanation}
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          className="btn-secondary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Previous</span>
        </button>

        {!showExplanation ? (
          <button
            onClick={handleSubmit}
            disabled={selectedAnswer === null}
            className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>Submit</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="btn-primary flex items-center space-x-2"
          >
            <span>{isLastQuestion ? 'Finish' : 'Next'}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Stats */}
      {attempts.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="stat-card p-4 text-center">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {attempts.length}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400">Attempted</p>
          </div>
          <div className="stat-card p-4 text-center">
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {attempts.filter(a => a.isCorrect).length}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400">Correct</p>
          </div>
          <div className="stat-card p-4 text-center">
            <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
              {((attempts.filter(a => a.isCorrect).length / attempts.length) * 100).toFixed(0)}%
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400">Accuracy</p>
          </div>
          <div className="stat-card p-4 text-center">
            <p className="text-2xl font-bold text-accent-600 dark:text-accent-400">
              {formatTime(Math.round(attempts.reduce((sum, a) => sum + a.timeSpent, 0) / attempts.length))}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400">Avg Time</p>
          </div>
        </div>
      )}
    </div>
  );
}
