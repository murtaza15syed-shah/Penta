import type { MockTestQuestion, MockTestSection } from './types';

const NUMBER_WORD_MAP: Record<string, string> = {
  zero: '0',
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
  ten: '10',
  eleven: '11',
  twelve: '12',
  thirteen: '13',
  fourteen: '14',
  fifteen: '15',
  sixteen: '16',
  seventeen: '17',
  eighteen: '18',
  nineteen: '19',
  twenty: '20',
  thirty: '30',
  forty: '40',
  fifty: '50',
  sixty: '60',
  seventy: '70',
  eighty: '80',
  ninety: '90',
  hundred: '100',
};

function normalizeAnswer(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[£$€]/g, '')
    .replace(/[.,!?;:'"()]/g, '')
    .replace(/\s+/g, ' ');
  return NUMBER_WORD_MAP[cleaned] ?? cleaned;
}

/**
 * Supports pipe-separated acceptable variants (e.g. "sixty|60" or "colour|color").
 */
export function isAnswerCorrect(userAnswer: string | undefined, correctAnswer: string): boolean {
  if (!userAnswer || !userAnswer.trim()) return false;
  const userNorm = normalizeAnswer(userAnswer);
  const variants = correctAnswer
    .split('|')
    .map((v) => v.trim())
    .filter(Boolean);
  return variants.some((variant) => normalizeAnswer(variant) === userNorm);
}

/**
 * Official British Council / Cambridge IELTS Academic raw-score (out of 40) band conversion.
 * When a custom admin test has fewer or more than 40 questions, scales raw score proportionally to /40.
 */
function ieltsBandFromScaled40(rawOutOf40: number, category?: string): number {
  const isListening = (category || '').toLowerCase().includes('listening');
  const score = Math.round(rawOutOf40);

  if (isListening) {
    if (score >= 39) return 9.0;
    if (score >= 37) return 8.5;
    if (score >= 35) return 8.0;
    if (score >= 32) return 7.5;
    if (score >= 30) return 7.0;
    if (score >= 26) return 6.5;
    if (score >= 23) return 6.0;
    if (score >= 18) return 5.5;
    if (score >= 16) return 5.0;
    if (score >= 13) return 4.5;
    if (score >= 10) return 4.0;
    if (score >= 6) return 3.5;
    if (score >= 4) return 3.0;
    return 2.5;
  }

  // Academic Reading official band conversion table (out of 40)
  if (score >= 39) return 9.0;
  if (score >= 37) return 8.5;
  if (score >= 35) return 8.0;
  if (score >= 33) return 7.5;
  if (score >= 30) return 7.0;
  if (score >= 27) return 6.5;
  if (score >= 23) return 6.0;
  if (score >= 19) return 5.5;
  if (score >= 15) return 5.0;
  if (score >= 13) return 4.5;
  if (score >= 10) return 4.0;
  if (score >= 8) return 3.5;
  if (score >= 6) return 3.0;
  return 2.5;
}

export function estimateExamScore(
  examType: 'IELTS' | 'PTE',
  percentage: number,
  options?: { score?: number; maxScore?: number; category?: string }
): { label: string; bandDescription: string } {
  if (examType === 'IELTS') {
    const rawOutOf40 =
      options?.maxScore === 40 && typeof options.score === 'number'
        ? options.score
        : (percentage / 100) * 40;
    const band = ieltsBandFromScaled40(rawOutOf40, options?.category);

    const desc =
      band >= 8.0
        ? 'Very good to expert user — strong command of academic detail, inference and distractors (practice estimate).'
        : band >= 7.0
          ? 'Good user — strong academic comprehension suitable for most competitive international universities (practice estimate).'
          : band >= 6.0
            ? 'Competent user — meets many international entry benchmarks; refine paraphrasing and distractor awareness for Band 7+.'
            : band >= 5.0
              ? 'Modest user — focus on skimming, scanning, word-limit accuracy and academic vocabulary.'
              : 'Limited to foundational level — build daily reading/listening stamina and review answer explanations carefully.';

    return {
      label: `Estimated Band ${band.toFixed(1)}`,
      bandDescription: desc,
    };
  }

  // PTE Academic 10–90 practice scale
  const pteScore = Math.max(10, Math.min(90, Math.round(10 + (percentage / 100) * 80)));
  const desc =
    pteScore >= 73
      ? 'High academic accuracy — practice estimate on the 10–90 scale.'
      : pteScore >= 58
        ? 'Solid intermediate-to-upper level — keep practising timed comprehension and collocations.'
        : pteScore >= 45
          ? 'Developing level — review academic vocabulary, grammar agreement and summary strategies.'
          : 'Foundational level — practise reading academic passages and listening for main ideas.';

  return {
    label: `Estimated ${pteScore} / 90`,
    bandDescription: desc,
  };
}

export interface GradedQuestionReview {
  question_number: number;
  section_index: number;
  question_type: string;
  prompt: string;
  user_answer: string;
  correct_answer: string;
  is_correct: boolean;
  explanation: string;
}

export interface SectionPerformance {
  section_index: number;
  title: string;
  correct: number;
  total: number;
  percentage: number;
}

export function gradeMockTest(params: {
  examType: 'IELTS' | 'PTE';
  category?: string;
  sections: MockTestSection[];
  questions: MockTestQuestion[];
  answers: Record<string, string>;
}): {
  score: number;
  maxScore: number;
  percentage: number;
  estimatedBand: string;
  bandDescription: string;
  sectionBreakdown: SectionPerformance[];
  review: GradedQuestionReview[];
  suggestions: string[];
} {
  let score = 0;
  let maxScore = 0;

  const sectionTotals = new Map<number, { correct: number; total: number }>();

  const review: GradedQuestionReview[] = params.questions.map((q) => {
    const pts = q.points || 1;
    maxScore += pts;
    const keyByNum = String(q.question_number);
    const userAnswer = params.answers[q.id] ?? params.answers[keyByNum] ?? '';
    const correct = isAnswerCorrect(userAnswer, q.correct_answer ?? '');
    if (correct) score += pts;

    const bucket = sectionTotals.get(q.section_index) ?? { correct: 0, total: 0 };
    bucket.total += 1;
    if (correct) bucket.correct += 1;
    sectionTotals.set(q.section_index, bucket);

    return {
      question_number: q.question_number,
      section_index: q.section_index,
      question_type: q.question_type,
      prompt: q.prompt,
      user_answer: userAnswer,
      correct_answer: (q.correct_answer ?? '').split('|')[0] || '',
      is_correct: correct,
      explanation: q.explanation ?? '',
    };
  });

  const percentage = maxScore > 0 ? Math.round((score / maxScore) * 10000) / 100 : 0;
  const { label, bandDescription } = estimateExamScore(params.examType, percentage, {
    score,
    maxScore,
    category: params.category,
  });

  const sectionBreakdown: SectionPerformance[] = params.sections.map((sec, idx) => {
    const stats = sectionTotals.get(idx) ?? { correct: 0, total: 0 };
    return {
      section_index: idx,
      title: sec.title,
      correct: stats.correct,
      total: stats.total,
      percentage: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
    };
  });

  const suggestions: string[] = [];
  const missedTFNG = review.filter((r) => !r.is_correct && r.question_type === 'true_false_ng').length;
  const missedFill = review.filter((r) => !r.is_correct && r.question_type === 'fill_blank').length;
  const unanswered = review.filter((r) => !r.user_answer.trim()).length;

  if (unanswered > 0) {
    suggestions.push(
      `You left ${unanswered} question${unanswered === 1 ? '' : 's'} unanswered. In British Council IELTS, there is no negative marking for wrong answers — always enter an answer for every question before time expires.`
    );
  }
  if (missedTFNG > 0) {
    suggestions.push(
      'Review True / False / Not Given carefully: select FALSE only when the passage directly contradicts the statement, and NOT GIVEN when the specific claim is absent or unverified.'
    );
  }
  if (missedFill > 0) {
    suggestions.push(
      'For Note/Table/Summary Completion items, check strict word limits (e.g., ONE WORD ONLY), exact spelling, singular/plural forms, and grammatical fit.'
    );
  }
  const weakestSection = [...sectionBreakdown].sort((a, b) => a.percentage - b.percentage)[0];
  if (weakestSection && weakestSection.percentage < 80) {
    suggestions.push(
      `Prioritise "${weakestSection.title}" (${weakestSection.correct}/${weakestSection.total} correct) — in IELTS, later passages/parts increase in complexity, so pacing earlier parts leaves extra minutes here.`
    );
  }
  if (suggestions.length === 0) {
    suggestions.push(
      'Outstanding accuracy across all parts! Pair this with timed IELTS Academic Writing (60 mins) and Speaking (11–14 mins) practice to build full 4-module exam readiness.'
    );
  }

  return {
    score,
    maxScore,
    percentage,
    estimatedBand: label,
    bandDescription,
    sectionBreakdown,
    review,
    suggestions,
  };
}
