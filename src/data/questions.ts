import { Question } from '../types';

export const sampleQuestions: Question[] = [
  // VARC - Reading Comprehension
  {
    id: 'varc-rc-1',
    section: 'VARC',
    topic: 'Reading Comprehension',
    question: 'The passage discusses the impact of climate change on marine ecosystems. According to the author, which of the following is the most immediate threat to coral reefs?',
    options: [
      'Ocean acidification',
      'Rising sea temperatures',
      'Overfishing',
      'Plastic pollution'
    ],
    correctAnswer: 1,
    explanation: 'The author emphasizes that rising sea temperatures are causing coral bleaching at an alarming rate, making it the most immediate threat to coral reefs.',
    difficulty: 'Medium'
  },
  {
    id: 'varc-rc-2',
    section: 'VARC',
    topic: 'Reading Comprehension',
    question: 'Based on the passage, what is the author\'s stance on geoengineering as a solution to climate change?',
    options: [
      'Strongly supportive',
      'Skeptical but open to research',
      'Completely opposed',
      'Neutral and non-committal'
    ],
    correctAnswer: 1,
    explanation: 'The author acknowledges potential benefits but raises concerns about unintended consequences, indicating a skeptical but research-open stance.',
    difficulty: 'Hard'
  },
  // VARC - Para Jumbles
  {
    id: 'varc-pj-1',
    section: 'VARC',
    topic: 'Para Jumbles',
    question: 'Arrange the sentences in the correct order:\nA. The company announced record profits.\nB. Share prices surged immediately.\nC. Investors reacted positively.\nD. The CEO attributed success to innovation.',
    options: [
      'A-B-C-D',
      'A-C-B-D',
      'D-A-B-C',
      'A-D-C-B'
    ],
    correctAnswer: 0,
    explanation: 'Logical flow: announcement (A) → market reaction (B) → investor sentiment (C) → CEO explanation (D).',
    difficulty: 'Easy'
  },
  {
    id: 'varc-pj-2',
    section: 'VARC',
    topic: 'Para Jumbles',
    question: 'Arrange the sentences in the correct order:\nA. However, challenges remain.\nB. Progress has been significant.\nC. The team celebrated milestones.\nD. Future goals were set.',
    options: [
      'B-A-C-D',
      'C-B-A-D',
      'B-C-A-D',
      'A-B-C-D'
    ],
    correctAnswer: 2,
    explanation: 'Logical flow: progress (B) → celebration (C) → acknowledging challenges (A) → future goals (D).',
    difficulty: 'Medium'
  },
  // VARC - Para Summary
  {
    id: 'varc-ps-1',
    section: 'VARC',
    topic: 'Para Summary',
    question: 'Which option best summarizes the passage about artificial intelligence?',
    options: [
      'AI will replace all human workers.',
      'AI presents both opportunities and challenges for society.',
      'AI development should be stopped immediately.',
      'AI is only useful for large corporations.'
    ],
    correctAnswer: 1,
    explanation: 'The passage presents a balanced view of AI\'s potential benefits and risks, making option B the best summary.',
    difficulty: 'Easy'
  },
  {
    id: 'varc-ps-2',
    section: 'VARC',
    topic: 'Para Summary',
    question: 'What is the main idea of the passage about renewable energy?',
    options: [
      'Solar energy is the only viable option.',
      'Renewable energy requires significant investment and policy support.',
      'Fossil fuels should be banned immediately.',
      'Wind energy is superior to all other sources.'
    ],
    correctAnswer: 1,
    explanation: 'The passage emphasizes that while renewable energy is promising, it needs investment and supportive policies to succeed.',
    difficulty: 'Medium'
  },
  // VARC - Odd One Out
  {
    id: 'varc-ooo-1',
    section: 'VARC',
    topic: 'Odd One Out',
    question: 'Four sentences are given. Three are part of a coherent paragraph. Identify the odd one out:\nA. The museum houses ancient artifacts.\nB. Visitors can explore various exhibits.\nC. The restaurant serves excellent food.\nD. Guided tours are available daily.',
    options: [
      'A',
      'B',
      'C',
      'D'
    ],
    correctAnswer: 2,
    explanation: 'Sentences A, B, and D describe museum features, while C is about a restaurant and doesn\'t fit the context.',
    difficulty: 'Easy'
  },
  {
    id: 'varc-ooo-2',
    section: 'VARC',
    topic: 'Odd One Out',
    question: 'Identify the odd one out:\nA. The study examined economic trends.\nB. Researchers analyzed market data.\nC. The chef prepared a delicious meal.\nD. Findings were published in journals.',
    options: [
      'A',
      'B',
      'C',
      'D'
    ],
    correctAnswer: 2,
    explanation: 'A, B, and D relate to research and economics, while C is about cooking and doesn\'t fit.',
    difficulty: 'Easy'
  },
  // DILR - Arrangements
  {
    id: 'dilr-arr-1',
    section: 'DILR',
    topic: 'Arrangements',
    question: 'Five people A, B, C, D, E sit in a row. A sits to the left of B but not at the ends. C sits between D and E. Who sits in the middle?',
    options: [
      'A',
      'B',
      'C',
      'D'
    ],
    correctAnswer: 1,
    explanation: 'Arrangement: D-C-E-A-B. B sits in the middle position.',
    difficulty: 'Medium'
  },
  {
    id: 'dilr-arr-2',
    section: 'DILR',
    topic: 'Arrangements',
    question: 'Six friends sit around a circular table. If A sits opposite B, and C sits to the immediate right of A, who sits opposite C?',
    options: [
      'B',
      'D',
      'E',
      'F'
    ],
    correctAnswer: 2,
    explanation: 'In a circle, the person opposite C would be two positions away from A\'s right, which is E.',
    difficulty: 'Hard'
  },
  // DILR - Games and Tournaments
  {
    id: 'dilr-gt-1',
    section: 'DILR',
    topic: 'Games and Tournaments',
    question: 'In a tournament with 8 teams where each team plays every other team once, how many total matches are played?',
    options: [
      '28',
      '32',
      '56',
      '64'
    ],
    correctAnswer: 0,
    explanation: 'Using combination formula: 8C2 = 8×7/2 = 28 matches.',
    difficulty: 'Easy'
  },
  {
    id: 'dilr-gt-2',
    section: 'DILR',
    topic: 'Games and Tournaments',
    question: 'Team A has 12 points, Team B has 10 points, Team C has 8 points. If a win gives 3 points and a draw gives 1, what is the minimum number of matches Team A could have won?',
    options: [
      '3',
      '4',
      '5',
      '6'
    ],
    correctAnswer: 1,
    explanation: 'With 4 wins (12 points), Team A could have achieved 12 points in minimum matches.',
    difficulty: 'Medium'
  },
  // DILR - Venn Diagrams
  {
    id: 'dilr-venn-1',
    section: 'DILR',
    topic: 'Venn Diagrams',
    question: 'In a class, 40 students like Math, 35 like Science, and 30 like English. 15 like both Math and Science, 12 like both Science and English, and 10 like both Math and English. 5 like all three subjects. How many students like only Math?',
    options: [
      '15',
      '18',
      '20',
      '22'
    ],
    correctAnswer: 2,
    explanation: 'Only Math = Total Math - (Math∩Science) - (Math∩English) + (All three) = 40 - 15 - 10 + 5 = 20.',
    difficulty: 'Medium'
  },
  {
    id: 'dilr-venn-2',
    section: 'DILR',
    topic: 'Venn Diagrams',
    question: 'If 60% of people read newspaper A, 40% read newspaper B, and 30% read both, what percentage reads neither?',
    options: [
      '10%',
      '20%',
      '30%',
      '40%'
    ],
    correctAnswer: 2,
    explanation: 'Reading at least one = 60 + 40 - 30 = 70%. Neither = 100 - 70 = 30%.',
    difficulty: 'Easy'
  },
  // DILR - Caselets
  {
    id: 'dilr-case-1',
    section: 'DILR',
    topic: 'Caselets',
    question: 'A company has 3 departments with 50, 60, and 70 employees respectively. 20% from first, 30% from second, and 40% from third department are women. What is the total percentage of women employees?',
    options: [
      '28%',
    '30%',
    '32%',
    '34%'
    ],
    correctAnswer: 1,
    explanation: 'Total women = 10 + 18 + 28 = 56. Total employees = 180. Percentage = 56/180 ≈ 31.11%, closest to 30%.',
    difficulty: 'Medium'
  },
  {
    id: 'dilr-case-2',
    section: 'DILR',
    topic: 'Caselets',
    question: 'Sales increased by 20% in Year 1, 30% in Year 2, and decreased by 10% in Year 3. What is the net change over 3 years?',
    options: [
      '+38%',
      '+40%',
      '+42%',
      '+44%'
    ],
    correctAnswer: 1,
    explanation: 'Net change = 1.2 × 1.3 × 0.9 = 1.404, which is +40.4%, closest to +40%.',
    difficulty: 'Hard'
  },
  // QA - Arithmetic
  {
    id: 'qa-arith-1',
    section: 'QA',
    topic: 'Arithmetic',
    question: 'A train 200m long crosses a pole in 10 seconds. What is its speed in km/h?',
    options: [
      '60 km/h',
      '72 km/h',
      '75 km/h',
      '80 km/h'
    ],
    correctAnswer: 1,
    explanation: 'Speed = Distance/Time = 200/10 = 20 m/s = 20 × 18/5 = 72 km/h.',
    difficulty: 'Easy'
  },
  {
    id: 'qa-arith-2',
    section: 'QA',
    topic: 'Arithmetic',
    question: 'If A can complete a work in 12 days and B in 18 days, how many days will they take working together?',
    options: [
      '6.2 days',
      '7.2 days',
    '8.2 days',
    '9.2 days'
    ],
    correctAnswer: 1,
    explanation: 'Combined rate = 1/12 + 1/18 = 5/36. Time = 36/5 = 7.2 days.',
    difficulty: 'Medium'
  },
  {
    id: 'qa-arith-3',
    section: 'QA',
    topic: 'Arithmetic',
    question: 'The ratio of ages of A and B is 3:4. After 6 years, the ratio becomes 4:5. What is A\'s current age?',
    options: [
      '12 years',
      '15 years',
      '18 years',
      '21 years'
    ],
    correctAnswer: 2,
    explanation: 'Let ages be 3x and 4x. After 6 years: (3x+6)/(4x+6) = 4/5. Solving gives x = 6. A\'s age = 3×6 = 18.',
    difficulty: 'Medium'
  },
  // QA - Algebra
  {
    id: 'qa-alg-1',
    section: 'QA',
    topic: 'Algebra',
    question: 'If x + 1/x = 5, what is the value of x² + 1/x²?',
    options: [
      '23',
      '25',
      '27',
      '29'
    ],
    correctAnswer: 0,
    explanation: 'Squaring both sides: (x + 1/x)² = 25 → x² + 2 + 1/x² = 25 → x² + 1/x² = 23.',
    difficulty: 'Easy'
  },
  {
    id: 'qa-alg-2',
    section: 'QA',
    topic: 'Algebra',
    question: 'Solve: |x - 3| + |x + 2| = 7',
    options: [
      'x = 1 or x = -4',
      'x = 2 or x = -3',
      'x = 3 or x = -2',
      'x = 4 or x = -1'
    ],
    correctAnswer: 1,
    explanation: 'Testing values: For x = 2: |2-3| + |2+2| = 1 + 4 = 5 ≠ 7. For x = 3: |3-3| + |3+2| = 0 + 5 = 5 ≠ 7. For x = 4: |4-3| + |4+2| = 1 + 6 = 7 ✓. For x = -3: |-3-3| + |-3+2| = 6 + 1 = 7 ✓.',
    difficulty: 'Hard'
  },
  {
    id: 'qa-alg-3',
    section: 'QA',
    topic: 'Algebra',
    question: 'If log₂(x) + log₂(x-2) = 3, what is the value of x?',
    options: [
      '2',
      '3',
      '4',
      '5'
    ],
    correctAnswer: 2,
    explanation: 'log₂[x(x-2)] = 3 → x(x-2) = 8 → x² - 2x - 8 = 0 → (x-4)(x+2) = 0. x = 4 (valid) or x = -2 (invalid).',
    difficulty: 'Medium'
  },
  // QA - Geometry
  {
    id: 'qa-geo-1',
    section: 'QA',
    topic: 'Geometry',
    question: 'The area of a circle is 154 cm². What is its circumference?',
    options: [
      '22 cm',
      '44 cm',
      '66 cm',
      '88 cm'
    ],
    correctAnswer: 1,
    explanation: 'πr² = 154 → r² = 49 → r = 7. Circumference = 2πr = 2 × 22/7 × 7 = 44 cm.',
    difficulty: 'Easy'
  },
  {
    id: 'qa-geo-2',
    section: 'QA',
    topic: 'Geometry',
    question: 'In a right triangle, the legs are 6 cm and 8 cm. What is the length of the hypotenuse?',
    options: [
      '9 cm',
      '10 cm',
      '11 cm',
      '12 cm'
    ],
    correctAnswer: 1,
    explanation: 'Using Pythagoras: h² = 6² + 8² = 36 + 64 = 100 → h = 10 cm.',
    difficulty: 'Easy'
  },
  {
    id: 'qa-geo-3',
    section: 'QA',
    topic: 'Geometry',
    question: 'The volume of a cube is 512 cm³. What is the total surface area?',
    options: [
      '384 cm²',
      '432 cm²',
      '484 cm²',
    '512 cm²'
    ],
    correctAnswer: 0,
    explanation: 'Side³ = 512 → side = 8. Surface area = 6 × side² = 6 × 64 = 384 cm².',
    difficulty: 'Medium'
  },
  // QA - Number System
  {
    id: 'qa-ns-1',
    section: 'QA',
    topic: 'Number System',
    question: 'What is the remainder when 2¹⁰⁰ is divided by 7?',
    options: [
      '1',
      '2',
      '3',
      '4'
    ],
    correctAnswer: 1,
    explanation: '2³ = 8 ≡ 1 (mod 7). 2¹⁰⁰ = (2³)³³ × 2¹ ≡ 1³³ × 2 ≡ 2 (mod 7).',
    difficulty: 'Hard'
  },
  {
    id: 'qa-ns-2',
    section: 'QA',
    topic: 'Number System',
    question: 'How many factors does 72 have?',
    options: [
      '8',
      '10',
      '12',
      '14'
    ],
    correctAnswer: 2,
    explanation: '72 = 2³ × 3². Number of factors = (3+1)(2+1) = 4 × 3 = 12.',
    difficulty: 'Easy'
  },
  {
    id: 'qa-ns-3',
    section: 'QA',
    topic: 'Number System',
    question: 'What is the HCF of 84, 126, and 168?',
    options: [
      '12',
      '14',
      '21',
      '42'
    ],
    correctAnswer: 3,
    explanation: '84 = 2² × 3 × 7, 126 = 2 × 3² × 7, 168 = 2³ × 3 × 7. HCF = 2 × 3 × 7 = 42.',
    difficulty: 'Medium'
  },
  // QA - Modern Math
  {
    id: 'qa-mm-1',
    section: 'QA',
    topic: 'Modern Math',
    question: 'In how many ways can 5 people be arranged in a line?',
    options: [
      '60',
      '100',
      '120',
      '150'
    ],
    correctAnswer: 2,
    explanation: '5! = 5 × 4 × 3 × 2 × 1 = 120 ways.',
    difficulty: 'Easy'
  },
  {
    id: 'qa-mm-2',
    section: 'QA',
    topic: 'Modern Math',
    question: 'A committee of 3 is to be formed from 5 people. How many ways?',
    options: [
      '5',
      '10',
      '15',
      '20'
    ],
    correctAnswer: 1,
    explanation: '5C3 = 5!/(3!×2!) = (5×4)/2 = 10 ways.',
    difficulty: 'Easy'
  },
  {
    id: 'qa-mm-3',
    section: 'QA',
    topic: 'Modern Math',
    question: 'What is the probability of getting exactly 2 heads when tossing 3 coins?',
    options: [
      '1/8',
      '2/8',
      '3/8',
      '4/8'
    ],
    correctAnswer: 2,
    explanation: 'Total outcomes = 2³ = 8. Favorable = 3C2 = 3. Probability = 3/8.',
    difficulty: 'Medium'
  }
];

export const getQuestionsByTopic = (topic: string): Question[] => {
  return sampleQuestions.filter(q => q.topic === topic);
};

export const getQuestionsBySection = (section: string): Question[] => {
  return sampleQuestions.filter(q => q.section === section);
};
