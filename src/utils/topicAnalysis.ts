import { Question, QuestionAttempt } from '../types';

export interface TopicAccuracy {
  topic: string;
  section: string;
  accuracy: number;
  count: number;
  correct: number;
  avgTime: number;
  lastAttempted: string;
}

export function computeTopicAccuracy(
  questions: Question[],
  attempts: QuestionAttempt[],
): TopicAccuracy[] {
  const topicMap: Record<string, TopicAccuracy> = {};

  questions.forEach(q => {
    const topicAttempts = attempts.filter(a => a.questionId === q.id);
    const correct = topicAttempts.filter(a => a.isCorrect).length;
    const total = topicAttempts.length;
    const avgTime = total > 0 ? topicAttempts.reduce((sum, a) => sum + a.timeSpent, 0) / total : 0;
    const lastAttempted = total > 0 ? topicAttempts[topicAttempts.length - 1].timestamp : '';

    topicMap[q.topic] = {
      topic: q.topic,
      section: q.section,
      accuracy: total > 0 ? (correct / total) * 100 : 0,
      count: total,
      correct,
      avgTime,
      lastAttempted,
    };
  });

  return Object.values(topicMap);
}

export function getSectionAccuracy(
  topicData: { topic: string; accuracy: number }[],
  questions: Question[],
): { section: string; avg: number }[] {
  const sections = ['VARC', 'DILR', 'QA'] as const;

  return sections.map(section => {
    const sectionTopics = topicData.filter(t =>
      questions.find(q => q.topic === t.topic)?.section === section,
    );
    const avg = sectionTopics.length > 0
      ? sectionTopics.reduce((sum, t) => sum + t.accuracy, 0) / sectionTopics.length
      : 0;
    return { section, avg };
  });
}
