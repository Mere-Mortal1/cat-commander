import { useState } from 'react';
import { Question, Section, Topic } from '../types';
import { sampleQuestions, getQuestionsByTopic, getQuestionsBySection } from '../data/questions';
import { BookOpen, Filter, ChevronDown, ChevronRight } from 'lucide-react';

const SECTION_TOPICS: Record<Section, Topic[]> = {
  VARC: ['Reading Comprehension', 'Para Jumbles', 'Para Summary', 'Odd One Out'],
  DILR: ['Arrangements', 'Games and Tournaments', 'Venn Diagrams', 'Caselets'],
  QA: ['Arithmetic', 'Algebra', 'Geometry', 'Number System', 'Modern Math'],
};

const DIFFICULTY_COLORS: Record<string, string> = {
  Easy: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  Medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  Hard: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

interface QuestionBankProps {
  onStartPractice: (questions: Question[]) => void;
}

export default function QuestionBank({ onStartPractice }: QuestionBankProps) {
  const [selectedSection, setSelectedSection] = useState<Section | 'all'>('all');
  const [selectedTopic, setSelectedTopic] = useState<Topic | 'all'>('all');
  const [expandedSections, setExpandedSections] = useState<Set<Section>>(new Set(['VARC', 'DILR', 'QA']));

  const toggleSection = (section: Section) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const filteredQuestions = sampleQuestions.filter(q => {
    if (selectedSection !== 'all' && q.section !== selectedSection) return false;
    if (selectedTopic !== 'all' && q.topic !== selectedTopic) return false;
    return true;
  });

  const handleTopicSelect = (topic: Topic) => {
    setSelectedTopic(topic);
    const topicQuestions = getQuestionsByTopic(topic);
    onStartPractice(topicQuestions);
  };

  const handleSectionSelect = (section: Section) => {
    setSelectedSection(section);
    setSelectedTopic('all');
    const sectionQuestions = getQuestionsBySection(section);
    onStartPractice(sectionQuestions);
  };

  const handleStartAll = () => {
    onStartPractice(filteredQuestions);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
            Question Bank
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            {sampleQuestions.length} questions across all topics
          </p>
        </div>
        <button
          onClick={handleStartAll}
          className="btn-primary flex items-center space-x-2"
        >
          <BookOpen className="w-5 h-5" />
          <span>Practice All</span>
        </button>
      </div>

      {/* Filters */}
      <div className="card-gradient p-4">
        <div className="flex items-center space-x-2 mb-4">
          <Filter className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Filter by Section
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setSelectedSection('all');
              setSelectedTopic('all');
            }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              selectedSection === 'all'
                ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-lg shadow-primary-500/30'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            All Sections ({sampleQuestions.length})
          </button>
          {(['VARC', 'DILR', 'QA'] as Section[]).map(section => (
            <button
              key={section}
              onClick={() => handleSectionSelect(section)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                selectedSection === section
                  ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-lg shadow-primary-500/30'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {section} ({getQuestionsBySection(section).length})
            </button>
          ))}
        </div>
      </div>

      {/* Topics by Section */}
      {(['VARC', 'DILR', 'QA'] as Section[]).map(section => {
        const topics = SECTION_TOPICS[section];
        const isExpanded = expandedSections.has(section);
        
        return (
          <div key={section} className="card-gradient overflow-hidden">
            <button
              onClick={() => toggleSection(section)}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <span className="text-lg font-semibold text-gray-900 dark:text-white">
                  {section}
                </span>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  ({getQuestionsBySection(section).length} questions)
                </span>
              </div>
              {isExpanded ? (
                <ChevronDown className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              ) : (
                <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              )}
            </button>

            {isExpanded && (
              <div className="px-4 pb-4 space-y-2">
                {topics.map(topic => {
                  const topicQuestions = getQuestionsByTopic(topic);
                  return (
                    <div
                      key={topic}
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                          {topic}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {topicQuestions.length} questions
                        </p>
                      </div>
                      <button
                        onClick={() => handleTopicSelect(topic)}
                        className="px-4 py-2 text-sm font-medium text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-xl transition-colors opacity-0 group-hover:opacity-100"
                      >
                        Practice
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      {/* Question Preview */}
      {filteredQuestions.length > 0 && (
        <div className="card-gradient p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {selectedTopic !== 'all' ? selectedTopic : selectedSection !== 'all' ? selectedSection : 'All'} Questions
          </h3>
          <div className="space-y-4">
            {filteredQuestions.slice(0, 5).map((question, index) => (
              <div
                key={question.id}
                className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                    Q{index + 1}
                  </span>
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-lg ${DIFFICULTY_COLORS[question.difficulty]}`}
                  >
                    {question.difficulty}
                  </span>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2">
                  {question.question}
                </p>
              </div>
            ))}
            {filteredQuestions.length > 5 && (
              <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                And {filteredQuestions.length - 5} more questions...
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
