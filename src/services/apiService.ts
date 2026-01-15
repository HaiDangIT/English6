import api from "../config/api";
import type {
  Grade,
  Book,
  Unit,
  Lesson,
  Question,
  Achievement,
  ListeningContent,
  Vocabulary,
  ReadingContent,
  User,
  Role,
  Claim,
  Category,
  QuestionSubmission,
  QuestionResult,
  CategoryStatistics,
  UserProgress,
  LessonProgress,
  UserStatistics,
  RecentActivity,
  StreakInfo,
  LeaderboardEntry,
  SRSItem,
  SRSStatistics,
  // ReviewResult,
  UserAchievement,
} from "../types";

// Grades
export const gradesService = {
  getAll: async (): Promise<Grade[]> => {
    const response = await api.get("/courses/grades");
    return response.data.data;
  },
  getById: async (id: number): Promise<Grade> => {
    const response = await api.get(`/courses/grades/${id}`);
    return response.data.data;
  },
  create: async (data: { gradeId: number; name: string }): Promise<Grade> => {
    const response = await api.post("/courses/grades", data);
    return response.data.data;
  },
  update: async (id: number, data: { name: string }): Promise<Grade> => {
    const response = await api.put(`/courses/grades/${id}`, data);
    return response.data.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/courses/grades/${id}`);
  },
};

// Books
export const booksService = {
  getAll: async (): Promise<Book[]> => {
    const response = await api.get("/courses/books");
    return response.data.data;
  },
  getById: async (id: number): Promise<Book> => {
    const response = await api.get(`/courses/books/${id}`);
    return response.data.data;
  },
  create: async (data: { name: string; gradeId: number }): Promise<Book> => {
    const response = await api.post("/courses/books", data);
    return response.data.data;
  },
  update: async (
    id: number,
    data: { name?: string; gradeId?: number }
  ): Promise<Book> => {
    const response = await api.put(`/courses/books/${id}`, data);
    return response.data.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/courses/books/${id}`);
  },
};

// Units
export const unitsService = {
  getAll: async (): Promise<Unit[]> => {
    const response = await api.get("/courses/units");
    return response.data.data;
  },
  getById: async (id: number): Promise<Unit> => {
    const response = await api.get(`/courses/units/${id}`);
    return response.data.data;
  },
  create: async (data: {
    title: string;
    description?: string;
    imageUrl?: string;
    orderNumber: number;
    bookId: number;
  }): Promise<Unit> => {
    const response = await api.post("/courses/units", data);
    return response.data.data;
  },
  update: async (id: number, data: Partial<Unit>): Promise<Unit> => {
    const response = await api.put(`/courses/units/${id}`, data);
    return response.data.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/courses/units/${id}`);
  },
};

// Lessons
export const lessonsService = {
  // Get all lessons
  getAll: async (): Promise<Lesson[]> => {
    const response = await api.get("/lessons");
    return response.data.data;
  },
  // Get lesson by ID
  getById: async (id: number): Promise<any> => {
    const response = await api.get(`/lessons/${id}`);
    return response.data.data;
  },
  // Get lessons by unit
  getByUnit: async (unitId: number): Promise<Lesson[]> => {
    const response = await api.get(`/lessons/unit/${unitId}`);
    return response.data.data;
  },
  // Get questions (deprecated - use questionsService.getByLesson instead)
  getQuestions: async (lessonId: number): Promise<Question[]> => {
    const response = await api.get(`/questions/lesson/${lessonId}`);
    return response.data.data;
  },
  // Get progress (if available)
  getProgress: async (lessonId: number): Promise<LessonProgress> => {
    const response = await api.get(`/lessons/${lessonId}/progress`);
    return response.data.data;
  },
  // Create lesson
  create: async (data: {
    title: string;
    lessonType: string;
    orderNumber: number;
    unitId: number;
  }): Promise<Lesson> => {
    const response = await api.post("/lessons", data);
    return response.data.data;
  },
  // Update lesson
  update: async (id: number, data: Partial<Lesson>): Promise<Lesson> => {
    const response = await api.put(`/lessons/${id}`, data);
    return response.data.data;
  },
  // Delete lesson
  delete: async (id: number): Promise<void> => {
    await api.delete(`/lessons/${id}`);
  },
};

// Questions
export const questionsService = {
  // Get all questions
  getAll: async (): Promise<Question[]> => {
    const response = await api.get("/questions");
    return response.data.data;
  },
  // Get questions by lesson
  getByLesson: async (lessonId: number): Promise<Question[]> => {
    const response = await api.get(`/questions/lesson/${lessonId}`);
    return response.data.data;
  },
  // Get question by ID
  getById: async (id: number): Promise<Question> => {
    const response = await api.get(`/questions/${id}`);
    return response.data.data;
  },
  // Get questions by type
  getByType: async (questionType: string): Promise<Question[]> => {
    const response = await api.get(`/questions/type/${questionType}`);
    return response.data.data;
  },
  // Get questions by difficulty
  getByDifficulty: async (difficulty: string): Promise<Question[]> => {
    const response = await api.get(`/questions/difficulty/${difficulty}`);
    return response.data.data;
  },
  // Submit answer và chấm điểm
  submit: async (submission: QuestionSubmission): Promise<QuestionResult> => {
    const response = await api.post("/questions/submit", submission);
    return response.data;
  },
  // Create question
  create: async (data: any): Promise<Question> => {
    const response = await api.post("/questions", data);
    return response.data.data;
  },
  // Update question
  update: async (id: number, data: any): Promise<Question> => {
    const response = await api.put(`/questions/${id}`, data);
    return response.data.data;
  },
  // Delete question
  delete: async (id: number): Promise<void> => {
    await api.delete(`/questions/${id}`);
  },
};

// Categories
export const categoriesService = {
  getAll: async (): Promise<Category[]> => {
    const response = await api.get("/categories");
    return response.data.data;
  },
  getById: async (id: number): Promise<Category> => {
    const response = await api.get(`/categories/${id}`);
    return response.data.data;
  },
  getByName: async (name: string): Promise<Category> => {
    const response = await api.get(`/categories/name/${name}`);
    return response.data.data;
  },
  getQuestions: async (id: number): Promise<Question[]> => {
    const response = await api.get(`/categories/${id}/questions`);
    return response.data.data;
  },
  getStatistics: async (id: number): Promise<CategoryStatistics> => {
    const response = await api.get(`/categories/${id}/statistics`);
    return response.data.data;
  },
  create: async (data: {
    name: string;
    description?: string;
  }): Promise<Category> => {
    const response = await api.post("/categories", data);
    return response.data.data;
  },
  update: async (
    id: number,
    data: { name?: string; description?: string }
  ): Promise<Category> => {
    const response = await api.put(`/categories/${id}`, data);
    return response.data.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/categories/${id}`);
  },
};

// Achievements
export const achievementsService = {
  getAll: async (): Promise<Achievement[]> => {
    const response = await api.get("/achievements");
    return response.data.data;
  },
  getById: async (id: string): Promise<Achievement> => {
    const response = await api.get(`/achievements/${id}`);
    return response.data.data;
  },
  getUserAchievements: async (userId: string): Promise<UserAchievement[]> => {
    const response = await api.get(`/achievements/users/${userId}`);
    return response.data.data;
  },
  unlockAchievement: async (
    userId: string,
    achievementId: string
  ): Promise<UserAchievement> => {
    const response = await api.post(
      `/achievements/users/${userId}/${achievementId}`
    );
    return response.data.data;
  },
  create: async (data: any): Promise<Achievement> => {
    const response = await api.post("/achievements", data);
    return response.data.data;
  },
  update: async (id: string, data: any): Promise<Achievement> => {
    const response = await api.put(`/achievements/${id}`, data);
    return response.data.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/achievements/${id}`);
  },
};

// Listening
export const listeningService = {
  getAll: async (): Promise<ListeningContent[]> => {
    const response = await api.get("/listening");
    return response.data.data;
  },
  getById: async (id: number): Promise<ListeningContent> => {
    const response = await api.get(`/listening/${id}`);
    return response.data.data;
  },
  getByLesson: async (lessonId: number): Promise<ListeningContent[]> => {
    const response = await api.get(`/listening/lesson/${lessonId}`);
    return response.data.data;
  },
  search: async (keyword: string): Promise<ListeningContent[]> => {
    const response = await api.get(`/listening/search?keyword=${keyword}`);
    return response.data.data;
  },
  getStatistics: async (): Promise<any> => {
    const response = await api.get("/listening/statistics");
    return response.data.data;
  },
  create: async (data: any): Promise<ListeningContent> => {
    const response = await api.post("/listening", data);
    return response.data.data;
  },
  update: async (id: number, data: any): Promise<ListeningContent> => {
    const response = await api.put(`/listening/${id}`, data);
    return response.data.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/listening/${id}`);
  },
};

// Users (Admin)
export const usersService = {
  // Use authService.getAllUsers() for new API
  getAll: async (): Promise<User[]> => {
    const response = await api.get("/auth/users");
    return response.data.data;
  },
  // Use authService.getUserById() for new API
  getById: async (id: string): Promise<User> => {
    const response = await api.get(`/auth/users/${id}`);
    return response.data.data;
  },
  // Use authService.updateUser() for new API
  create: async (data: any): Promise<User> => {
    const response = await api.post("/users", data);
    return response.data.data;
  },
  // Use authService.updateUser() for new API
  update: async (id: string, data: any): Promise<User> => {
    const response = await api.put(`/auth/users/${id}`, data);
    return response.data.data;
  },
  // Use authService.deleteUser() for new API
  delete: async (id: string): Promise<void> => {
    await api.delete(`/auth/users/${id}`);
  },
};

// Roles
export const rolesService = {
  getAll: async (): Promise<Role[]> => {
    const response = await api.get("/roles");
    return response.data.data;
  },
  getById: async (id: number): Promise<Role> => {
    const response = await api.get(`/roles/${id}`);
    return response.data.data;
  },
  getUserRoles: async (userId: string): Promise<Role[]> => {
    const response = await api.get(`/roles/users/${userId}`);
    return response.data.data;
  },
  assignRoleToUser: async (userId: string, roleId: number): Promise<void> => {
    await api.post(`/roles/users/${userId}/${roleId}`);
  },
  getClaims: async (): Promise<Claim[]> => {
    const response = await api.get("/roles/claims");
    return response.data.data;
  },
  assignClaimToRole: async (roleId: number, claimId: number): Promise<void> => {
    await api.post(`/roles/${roleId}/claims`, { claimId });
  },
  removeClaimFromRole: async (
    roleId: number,
    claimId: number
  ): Promise<void> => {
    await api.delete(`/roles/${roleId}/claims/${claimId}`);
  },
  create: async (data: {
    name: string;
    description?: string;
  }): Promise<Role> => {
    const response = await api.post("/roles", data);
    return response.data.data;
  },
  update: async (
    id: number,
    data: { name?: string; description?: string }
  ): Promise<Role> => {
    const response = await api.put(`/roles/${id}`, data);
    return response.data.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/roles/${id}`);
  },
};

// Claims
export const claimsService = {
  getAll: async (): Promise<Claim[]> => {
    const response = await api.get("/claims");
    return response.data.data;
  },
  getById: async (id: number): Promise<Claim> => {
    const response = await api.get(`/claims/${id}`);
    return response.data.data;
  },
  create: async (data: {
    code: string;
    description?: string;
  }): Promise<Claim> => {
    const response = await api.post("/claims", data);
    return response.data.data;
  },
  update: async (
    id: number,
    data: { code?: string; description?: string }
  ): Promise<Claim> => {
    const response = await api.put(`/claims/${id}`, data);
    return response.data.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/claims/${id}`);
  },
};

// Vocabularies
export const vocabulariesService = {
  getAll: async (): Promise<Vocabulary[]> => {
    const response = await api.get("/vocabularies");
    return response.data.data;
  },
  getById: async (id: number): Promise<Vocabulary> => {
    const response = await api.get(`/vocabularies/${id}`);
    return response.data.data;
  },
  getByLesson: async (lessonId: number): Promise<Vocabulary[]> => {
    const response = await api.get(`/vocabularies/lesson/${lessonId}`);
    return response.data.data;
  },
  getByLevel: async (level: string): Promise<Vocabulary[]> => {
    const response = await api.get(`/vocabularies/level/${level}`);
    return response.data.data;
  },
  search: async (keyword: string): Promise<Vocabulary[]> => {
    const response = await api.get(`/vocabularies/search?keyword=${keyword}`);
    return response.data.data;
  },
  getStatistics: async (): Promise<any> => {
    const response = await api.get("/vocabularies/statistics");
    return response.data.data;
  },
  create: async (data: any): Promise<Vocabulary> => {
    const response = await api.post("/vocabularies", data);
    return response.data.data;
  },
  update: async (id: number, data: any): Promise<Vocabulary> => {
    const response = await api.put(`/vocabularies/${id}`, data);
    return response.data.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/vocabularies/${id}`);
  },
};

// Reading Contents
export const readingsService = {
  getAll: async (): Promise<ReadingContent[]> => {
    const response = await api.get("/readings");
    return response.data.data;
  },
  getById: async (id: number): Promise<ReadingContent> => {
    const response = await api.get(`/readings/${id}`);
    return response.data.data;
  },
  getByLesson: async (lessonId: number): Promise<ReadingContent[]> => {
    const response = await api.get(`/readings/lesson/${lessonId}`);
    return response.data.data;
  },
  getByDifficulty: async (difficulty: string): Promise<ReadingContent[]> => {
    const response = await api.get(`/readings/difficulty/${difficulty}`);
    return response.data.data;
  },
  getByTopic: async (topic: string): Promise<ReadingContent[]> => {
    const response = await api.get(`/readings/topic/${topic}`);
    return response.data.data;
  },
  search: async (keyword: string): Promise<ReadingContent[]> => {
    const response = await api.get(`/readings/search?keyword=${keyword}`);
    return response.data.data;
  },
  create: async (data: any): Promise<ReadingContent> => {
    const response = await api.post("/readings", data);
    return response.data.data;
  },
  update: async (id: number, data: any): Promise<ReadingContent> => {
    const response = await api.put(`/readings/${id}`, data);
    return response.data.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/readings/${id}`);
  },
};

// ============ Progress Tracking ============

export const progressService = {
  // Lấy tổng tiến độ của user
  getUserProgress: async (userId: string): Promise<UserProgress> => {
    const response = await api.get(`/progress/users/${userId}`);
    return response.data.data;
  },
  // Tiến độ theo lessons
  getUserLessonsProgress: async (userId: string): Promise<LessonProgress[]> => {
    const response = await api.get(`/progress/users/${userId}/lessons`);
    return response.data.data;
  },
  // Tiến độ lesson cụ thể
  getLessonProgress: async (
    userId: string,
    lessonId: number
  ): Promise<LessonProgress> => {
    const response = await api.get(
      `/progress/users/${userId}/lessons/${lessonId}`
    );
    return response.data.data;
  },
  // Thống kê tổng quan
  getUserStatistics: async (userId: string): Promise<UserStatistics> => {
    const response = await api.get(`/progress/users/${userId}/statistics`);
    return response.data.data;
  },
  // Hoạt động gần đây
  getRecentActivity: async (userId: string): Promise<RecentActivity[]> => {
    const response = await api.get(`/progress/users/${userId}/recent`);
    return response.data.data;
  },
  // Cập nhật tiến độ
  updateLessonProgress: async (
    userId: string,
    lessonId: number,
    data: {
      status?: "not_started" | "in_progress" | "completed";
      score?: number;
    }
  ): Promise<LessonProgress> => {
    const response = await api.post(
      `/progress/users/${userId}/lessons/${lessonId}`,
      data
    );
    return response.data.data;
  },
  // Chuỗi ngày học
  getUserStreak: async (userId: string): Promise<StreakInfo> => {
    const response = await api.get(`/progress/users/${userId}/streak`);
    return response.data.data;
  },
  // Bảng xếp hạng
  getLeaderboard: async (limit?: number): Promise<LeaderboardEntry[]> => {
    const response = await api.get(
      `/progress/leaderboard${limit ? `?limit=${limit}` : ""}`
    );
    return response.data.data;
  },
};

// ============ SRS - Spaced Repetition System ============

export const srsService = {
  // Lấy SRS items của user
  getUserItems: async (userId: string): Promise<SRSItem[]> => {
    const response = await api.get(`/srs/users/${userId}`);
    return response.data.data;
  },
  // Lấy items cần ôn
  getDueItems: async (userId: string): Promise<SRSItem[]> => {
    const response = await api.get(`/srs/users/${userId}/due`);
    return response.data.data;
  },
  // Thống kê SRS
  getStatistics: async (userId: string): Promise<SRSStatistics> => {
    const response = await api.get(`/srs/users/${userId}/statistics`);
    return response.data.data;
  },
  // Lấy SRS item theo ID
  getById: async (id: number): Promise<SRSItem> => {
    const response = await api.get(`/srs/${id}`);
    return response.data.data;
  },
  // Tạo SRS item mới
  create: async (data: {
    userId: string;
    vocabularyId: number;
  }): Promise<SRSItem> => {
    const response = await api.post("/srs", data);
    return response.data.data;
  },
  // Cập nhật SRS item
  update: async (id: number, data: Partial<SRSItem>): Promise<SRSItem> => {
    const response = await api.put(`/srs/${id}`, data);
    return response.data.data;
  },
  // Xóa SRS item
  delete: async (id: number): Promise<void> => {
    await api.delete(`/srs/${id}`);
  },
  // Đánh giá sau ôn
  review: async (id: number, quality: number): Promise<SRSItem> => {
    const response = await api.post(`/srs/${id}/review`, { quality });
    return response.data.data;
  },
};

// Grammar Service
export const grammarService = {
  getAll: async () => {
    const response = await api.get("/grammar");
    return response.data.data;
  },
  getById: async (id: number) => {
    const response = await api.get(`/grammar/${id}`);
    return response.data.data;
  },
  getByLesson: async (lessonId: number) => {
    const response = await api.get(`/grammar/lesson/${lessonId}`);
    return response.data.data;
  },
  create: async (data: any) => {
    const response = await api.post("/grammar", data);
    return response.data.data;
  },
  update: async (id: number, data: any) => {
    const response = await api.put(`/grammar/${id}`, data);
    return response.data.data;
  },
  delete: async (id: number) => {
    await api.delete(`/grammar/${id}`);
  },
};

// Speaking Service
export const speakingService = {
  getAll: async () => {
    const response = await api.get("/speaking");
    return response.data.data;
  },
  getById: async (id: number) => {
    const response = await api.get(`/speaking/${id}`);
    return response.data.data;
  },
  getByLesson: async (lessonId: number) => {
    const response = await api.get(`/speaking/lesson/${lessonId}`);
    return response.data.data;
  },
  create: async (data: any) => {
    const response = await api.post("/speaking", data);
    return response.data.data;
  },
  update: async (id: number, data: any) => {
    const response = await api.put(`/speaking/${id}`, data);
    return response.data.data;
  },
  delete: async (id: number) => {
    await api.delete(`/speaking/${id}`);
  },
};

// Writing Service
export const writingService = {
  getAll: async () => {
    const response = await api.get("/writing");
    return response.data.data;
  },
  getById: async (id: number) => {
    const response = await api.get(`/writing/${id}`);
    return response.data.data;
  },
  getByLesson: async (lessonId: number) => {
    const response = await api.get(`/writing/lesson/${lessonId}`);
    return response.data.data;
  },
  create: async (data: any) => {
    const response = await api.post("/writing", data);
    return response.data.data;
  },
  update: async (id: number, data: any) => {
    const response = await api.put(`/writing/${id}`, data);
    return response.data.data;
  },
  delete: async (id: number) => {
    await api.delete(`/writing/${id}`);
  },
};

// Upload Service - File uploads (audio, images)
export const uploadService = {
  uploadFile: async (
    file: File,
    type: "audio" | "image" | "file"
  ): Promise<{ url: string; filename: string }> => {
    const formData = new FormData();
    formData.append("file", file);

    const endpoint =
      type === "audio"
        ? "/upload/audio"
        : type === "image"
        ? "/upload/image"
        : "/upload/file";

    const response = await api.post(endpoint, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data.data;
  },
  deleteFile: async (
    filename: string,
    type?: "audio" | "image"
  ): Promise<void> => {
    const params = type ? `?type=${type}` : "";
    await api.delete(`/upload/${filename}${params}`);
  },
};
