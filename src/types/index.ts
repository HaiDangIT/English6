export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface UserPayload {
  userId: string;
  email: string;
  roles: string[];
  claims: string[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
}

export interface QuestionSubmission {
  questionId: number;
  userAnswer: any; // Can be string, number, boolean, object depending on question type
}

export interface QuestionSubmissionResult {
  questionId: number;
  isCorrect: boolean;
  score: number;
  maxScore: number;
  userAnswer: any;
  correctAnswer: any;
  explanation?: string;
}

export interface LessonProgress {
  lessonId: number;
  completedPercent: number;
}

// Question Types
export interface PhoneticsPronunciationOption {
  id: string;
  word: string;
  underlined: string;
  pronunciation: string;
}

export interface PhoneticsStressOption {
  id: string;
  word: string;
  stress: string;
}

export interface MultipleChoiceOption {
  id: string;
  text: string;
}

export interface BlankDefinition {
  position: number;
  type?: string;
  acceptedAnswers: string[];
}

export interface MatchingColumn {
  id: string;
  text: string;
}

// Category
export interface Category {
  categoryId: number;
  name: string;
  description?: string;
}

// Vocabulary
export interface Vocabulary {
  vocabularyId: number;
  word: string;
  phonetic?: string;
  partOfSpeech?: string;
  meaning: string;
  englishDef?: string;
  example?: string;
  imageUrl?: string;
  audioUrl?: string;
  level?: string;
  lessonId?: number;
}
