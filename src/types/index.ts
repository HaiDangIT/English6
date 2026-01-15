// API Response Structure
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
}

export interface ApiError {
  success: false;
  error: {
    message: string;
    statusCode: number;
    timestamp: string;
    details?: any;
  };
}

export interface User {
  userId: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  xp: number;
  level: number;
  streakCount: number;
  lastStudyAt?: string;
  roles?: Role[];
  userRoles?: {
    role: {
      roleId: number;
      name: string;
      roleClaims?: {
        claim: {
          code: string;
        };
      }[];
    };
  }[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Role {
  roleId: number;
  name: string;
  description?: string;
}

export interface Grade {
  gradeId: number;
  name: string;
}

export interface Book {
  bookId: number;
  name: string;
  gradeId: number;
  grade?: Grade;
}

export interface Unit {
  unitId: number;
  title: string;
  description?: string;
  imageUrl?: string;
  orderNumber: number;
  bookId: number;
  book?: Book;
}

export interface Lesson {
  lessonId: number;
  title: string;
  lessonType:
    | "reading"
    | "listening"
    | "speaking"
    | "writing"
    | "grammar"
    | "vocabulary";
  orderNumber: number;
  unitId: number;
  unit?: Unit;
}

// Question Types - 18 dạng bài thi tiếng Anh lớp 6
export type QuestionType =
  // Phonetics (2 dạng)
  | "phonetics_pronunciation"
  | "phonetics_stress"
  // Vocabulary & Grammar (4 dạng)
  | "multiple_choice"
  | "fill_in_blank"
  | "word_form"
  | "verb_tenses"
  // Reading (3 dạng)
  | "true_false"
  | "reading_comprehension"
  | "cloze_test"
  // Writing (3 dạng)
  | "sentence_transformation"
  | "word_arrangement"
  | "paragraph_writing"
  // Listening (3 dạng)
  | "listening_fill_blank"
  | "listening_multiple_choice"
  | "listening_true_false"
  // Speaking & Interaction (3 dạng)
  | "matching"
  | "speaking_response"
  | "dialogue_completion";

export interface Question {
  questionId: number;
  lessonId: number;
  questionType: QuestionType;
  instruction?: string;
  questionText?: string;
  contentJson: Record<string, any>;
  correctAnswer?: any;
  explanation?: string;
  audioUrl?: string | null;
  imageUrl?: string | null;
  difficulty?: "easy" | "medium" | "hard";
  points: number;
  timeLimit?: number | null;
  orderNumber: number;
  lesson?: Lesson;
  userProgress?: {
    isCorrect: boolean;
    score: number;
    attemptedAt: string;
  };
  questionVocabularies?: QuestionVocabulary[];
  questionCategories?: QuestionCategory[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Achievement {
  achievementId: string;
  title: string;
  description: string;
  badgeIconUrl?: string;
  requiredConditionJson: any;
}

export interface ListeningContent {
  listeningId: number;
  lessonId: number;
  audioUrl: string;
  transcriptText?: string;
  lesson?: Lesson;
}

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
  level: string; // A1, A2, B1, B2, C1, C2
  lessonId?: number;
  lesson?: Lesson;
  questionVocabularies?: QuestionVocabulary[];
  unit?: Unit;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReadingContent {
  readingId: number;
  title: string;
  content: string;
  imageUrl?: string;
  topic?: string;
  difficulty: "easy" | "medium" | "hard";
  wordCount: number;
  estimatedTime: number;
  lessonId?: number;
  lesson?: Lesson;
  createdAt?: string;
  updatedAt?: string;
}

export interface Claim {
  claimId: number;
  code: string;
  description?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  data: {
    token: string;
    user: User;
  };
  message: string;
  timestamp: string;
}

// Category - Phân loại câu hỏi
export interface Category {
  categoryId: number;
  name: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

// QuestionVocabulary - Liên kết Question ↔ Vocabulary
export interface QuestionVocabulary {
  questionVocabularyId: number;
  questionId: number;
  vocabularyId: number;
  question?: Question;
  vocabulary?: Vocabulary;
}

// QuestionCategory - Liên kết Question ↔ Category
export interface QuestionCategory {
  questionCategoryId: number;
  questionId: number;
  categoryId: number;
  question?: Question;
  category?: Category;
}

// Submit Answer Request
export interface QuestionSubmission {
  questionId: number;
  userAnswer: any; // string | boolean | object | array tùy theo questionType
}

// Submit Answer Response
export interface QuestionResult {
  questionId: number;
  isCorrect: boolean;
  score: number;
  maxScore: number;
  userAnswer: any;
  correctAnswer: any;
  explanation?: string;
}

// Category Statistics
export interface CategoryStatistics {
  totalQuestions: number;
  byDifficulty: {
    difficulty: string;
    count: number;
  }[];
}

// ============ Progress & Statistics ============

export interface UserProgress {
  userId: string;
  totalXp: number;
  totalLessonsCompleted: number;
  totalQuestionsAnswered: number;
  averageScore: number;
  streakCount: number;
  lastActivityDate: string;
}

export interface LessonProgress {
  lessonProgressId: number;
  userId: string;
  lessonId: number;
  status: "not_started" | "in_progress" | "completed";
  score?: number;
  completedAt?: string;
  lesson?: Lesson;
}

export interface UserStatistics {
  totalXp: number;
  level: number;
  totalLessonsCompleted: number;
  totalQuestionsAnswered: number;
  correctAnswers: number;
  averageScore: number;
  streakCount: number;
  byCategory: {
    categoryName: string;
    totalQuestions: number;
    correctAnswers: number;
    averageScore: number;
  }[];
  byDifficulty: {
    difficulty: string;
    totalQuestions: number;
    correctAnswers: number;
    averageScore: number;
  }[];
}

export interface RecentActivity {
  activityId: number;
  userId: string;
  activityType: string;
  description: string;
  xpGained?: number;
  createdAt: string;
}

export interface StreakInfo {
  userId: string;
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  fullName: string;
  avatarUrl?: string;
  xp: number;
  level: number;
  streakCount: number;
}

// ============ SRS (Spaced Repetition System) ============

export interface SRSItem {
  srsItemId: number;
  userId: string;
  vocabularyId: number;
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReviewDate: string;
  lastReviewDate?: string;
  vocabulary?: Vocabulary;
}

export interface SRSStatistics {
  totalItems: number;
  dueToday: number;
  newItems: number;
  learningItems: number;
  reviewedItems: number;
  averageEaseFactor: number;
}

export interface ReviewResult {
  srsItemId: number;
  quality: number; // 0-5: 0=complete blackout, 5=perfect response
}

// ============ User Achievements ============

export interface UserAchievement {
  userAchievementId: number;
  userId: string;
  achievementId: string;
  unlockedAt: string;
  achievement?: Achievement;
  user?: User;
}
