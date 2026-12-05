export interface TableData {
  headers: string[];
  rows: (string | number)[][];
}

export interface QuizOption {
  label: string;
  text: string;
}

export interface SubQuestion {
  label: string;
  answer: string;
  options?: string[];
}

export type QuestionType = 'mcq' | 'fill_in' | 'numeric_group' | 'dropdown';

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  topic: string;
  prompt: string;
  table?: TableData;
  options?: QuizOption[];
  correctIndex?: number;
  answer?: string;
  subQuestions?: SubQuestion[];
  sourceFile?: string;
  correctUnknown?: boolean;
}

export type QuizMode = 'daily' | 'all' | 'topic' | 'mistakes' | 'bank';

export interface QuizSettings {
  timerSeconds: number; // 0 = no timer, 15, 25, 45
  questionCount: number; // 10, 15, 25, or 0 for all
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
}

export interface AnswerRecord {
  questionId: string;
  isCorrect: boolean;
  pointsEarned: number;
  timeSpent: number;
  userAnswer: string;
}
