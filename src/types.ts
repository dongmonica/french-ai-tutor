
export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface ExampleSentence {
  french: string;
  chinese: string;
}

export interface QuizQuestion {
  question: string;
  options?: string[];
  answer: string;
  explanation: string;
  type: 'multiple-choice' | 'fill-in-the-blank' | 'translation' | 'conjugation';
}

export interface WordInfo {
  word: string;
  meaning: string;
  partOfSpeech: string;
  pronunciation: string;
  level: CEFRLevel;
  examples: ExampleSentence[];
  miniQuiz: QuizQuestion;
}

export interface ExerciseSet {
  title: string;
  questions: QuizQuestion[];
}

export type AppView = 'home' | 'search' | 'practice' | 'chat';
