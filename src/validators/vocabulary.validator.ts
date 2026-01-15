import { z } from "zod";

/**
 * Validator cho tạo từ vựng mới
 */
export const createVocabularySchema = z.object({
  body: z.object({
    word: z.string().min(1, "Word is required").max(100),
    phonetic: z.string().max(100).optional(),
    partOfSpeech: z
      .enum([
        "noun",
        "verb",
        "adjective",
        "adverb",
        "pronoun",
        "preposition",
        "conjunction",
        "interjection",
        "article",
      ])
      .optional(),
    meaning: z.string().min(1, "Meaning is required"),
    englishDef: z.string().optional(),
    example: z.string().optional(),
    imageUrl: z.string().url().max(500).optional().or(z.literal("")),
    audioUrl: z.string().url().max(500).optional().or(z.literal("")),
    level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]).optional(),
    lessonId: z.number().int().positive().optional(),
    unitId: z.number().int().positive().optional(),
  }),
});

/**
 * Validator cho cập nhật từ vựng
 */
export const updateVocabularySchema = z.object({
  params: z.object({
    vocabularyId: z.string().transform((val) => parseInt(val, 10)),
  }),
  body: z.object({
    word: z.string().min(1).max(100).optional(),
    phonetic: z.string().max(100).optional().nullable(),
    partOfSpeech: z
      .enum([
        "noun",
        "verb",
        "adjective",
        "adverb",
        "pronoun",
        "preposition",
        "conjunction",
        "interjection",
        "article",
      ])
      .optional()
      .nullable(),
    meaning: z.string().min(1).optional(),
    englishDef: z.string().optional().nullable(),
    example: z.string().optional().nullable(),
    imageUrl: z.string().url().max(500).optional().nullable().or(z.literal("")),
    audioUrl: z.string().url().max(500).optional().nullable().or(z.literal("")),
    level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]).optional().nullable(),
    lessonId: z.number().int().positive().optional().nullable(),
    unitId: z.number().int().positive().optional().nullable(),
  }),
});

/**
 * Validator cho lấy danh sách từ vựng
 */
export const getVocabulariesSchema = z.object({
  query: z.object({
    page: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 1)),
    pageSize: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 50)),
    lessonId: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : undefined)),
    unitId: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : undefined)),
    level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]).optional(),
    partOfSpeech: z
      .enum([
        "noun",
        "verb",
        "adjective",
        "adverb",
        "pronoun",
        "preposition",
        "conjunction",
        "interjection",
        "article",
      ])
      .optional(),
    search: z.string().optional(),
  }),
});

/**
 * Validator cho lấy từ vựng theo ID
 */
export const getVocabularyByIdSchema = z.object({
  params: z.object({
    vocabularyId: z.string().transform((val) => parseInt(val, 10)),
  }),
});

/**
 * Validator cho lấy từ vựng theo lesson
 */
export const getVocabulariesByLessonSchema = z.object({
  params: z.object({
    lessonId: z.string().transform((val) => parseInt(val, 10)),
  }),
});

/**
 * Validator cho lấy từ vựng theo unit
 */
export const getVocabulariesByUnitSchema = z.object({
  params: z.object({
    unitId: z.string().transform((val) => parseInt(val, 10)),
  }),
});

/**
 * Validator cho lấy từ vựng theo level
 */
export const getVocabulariesByLevelSchema = z.object({
  params: z.object({
    level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]),
  }),
});

/**
 * Validator cho xóa từ vựng
 */
export const deleteVocabularySchema = z.object({
  params: z.object({
    vocabularyId: z.string().transform((val) => parseInt(val, 10)),
  }),
});

/**
 * Validator cho xóa nhiều từ vựng
 */
export const deleteVocabulariesSchema = z.object({
  body: z.object({
    vocabularyIds: z
      .array(z.number().int().positive())
      .min(1, "At least one vocabulary ID is required"),
  }),
});

/**
 * Validator cho tìm kiếm từ vựng
 */
export const searchVocabulariesSchema = z.object({
  query: z.object({
    keyword: z.string().min(1, "Search keyword is required"),
    page: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 1)),
    pageSize: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 50)),
  }),
});
