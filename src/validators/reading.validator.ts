import { z } from "zod";

/**
 * Validator cho tạo bài đọc mới
 */
export const createReadingSchema = z.object({
  body: z.object({
    lessonId: z.number().int().positive("Lesson ID must be a positive integer"),
    title: z.string().min(1, "Title is required").max(255),
    content: z.string().min(1, "Content is required"),
    imageUrl: z.string().url().max(500).optional().or(z.literal("")),
    topic: z.string().max(100).optional(),
    difficulty: z.enum(["easy", "medium", "hard"]).optional(),
    wordCount: z.number().int().min(0).optional(),
    estimatedTime: z.number().int().min(0).optional(),
  }),
});

/**
 * Validator cho cập nhật bài đọc
 */
export const updateReadingSchema = z.object({
  params: z.object({
    readingId: z.string().transform((val) => parseInt(val, 10)),
  }),
  body: z.object({
    lessonId: z.number().int().positive().optional(),
    title: z.string().min(1).max(255).optional(),
    content: z.string().min(1).optional(),
    imageUrl: z.string().url().max(500).optional().nullable().or(z.literal("")),
    topic: z.string().max(100).optional().nullable(),
    difficulty: z.enum(["easy", "medium", "hard"]).optional().nullable(),
    wordCount: z.number().int().min(0).optional().nullable(),
    estimatedTime: z.number().int().min(0).optional().nullable(),
  }),
});

/**
 * Validator cho lấy danh sách bài đọc
 */
export const getReadingsSchema = z.object({
  query: z.object({
    page: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 1)),
    pageSize: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 20)),
    lessonId: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : undefined)),
    difficulty: z.enum(["easy", "medium", "hard"]).optional(),
    topic: z.string().optional(),
    search: z.string().optional(),
  }),
});

/**
 * Validator cho lấy bài đọc theo ID
 */
export const getReadingByIdSchema = z.object({
  params: z.object({
    readingId: z.string().transform((val) => parseInt(val, 10)),
  }),
});

/**
 * Validator cho lấy bài đọc theo lesson
 */
export const getReadingsByLessonSchema = z.object({
  params: z.object({
    lessonId: z.string().transform((val) => parseInt(val, 10)),
  }),
});

/**
 * Validator cho lấy bài đọc theo độ khó
 */
export const getReadingsByDifficultySchema = z.object({
  params: z.object({
    difficulty: z.enum(["easy", "medium", "hard"]),
  }),
  query: z.object({
    page: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 1)),
    pageSize: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 20)),
  }),
});

/**
 * Validator cho lấy bài đọc theo chủ đề
 */
export const getReadingsByTopicSchema = z.object({
  params: z.object({
    topic: z.string().min(1, "Topic is required"),
  }),
  query: z.object({
    page: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 1)),
    pageSize: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 20)),
  }),
});

/**
 * Validator cho xóa bài đọc
 */
export const deleteReadingSchema = z.object({
  params: z.object({
    readingId: z.string().transform((val) => parseInt(val, 10)),
  }),
});

/**
 * Validator cho xóa nhiều bài đọc
 */
export const deleteReadingsSchema = z.object({
  body: z.object({
    readingIds: z
      .array(z.number().int().positive())
      .min(1, "At least one reading ID is required"),
  }),
});

/**
 * Validator cho tìm kiếm bài đọc
 */
export const searchReadingsSchema = z.object({
  query: z.object({
    keyword: z.string().min(1, "Search keyword is required"),
    page: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 1)),
    pageSize: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 20)),
  }),
});
