import { z } from "zod";
import { QuestionType } from "@prisma/client";

export const submitAnswerSchema = z.object({
  body: z.object({
    questionId: z.number({
      required_error: "Question ID is required",
    }),
    userAnswer: z.any({
      required_error: "Answer is required",
    }),
  }),
});

export const getQuestionsSchema = z.object({
  params: z.object({
    lessonId: z.string().transform(Number),
  }),
});

export const getQuestionByIdSchema = z.object({
  params: z.object({
    questionId: z.string().transform(Number),
  }),
});

export const createQuestionSchema = z.object({
  body: z.object({
    lessonId: z.number({
      required_error: "Lesson ID is required",
    }),
    questionType: z.nativeEnum(QuestionType, {
      required_error: "Question type is required",
    }),
    instruction: z.string().optional(),
    questionText: z.string().optional(),
    contentJson: z.any({
      required_error: "Content JSON is required",
    }),
    correctAnswer: z.any().optional(),
    explanation: z.string().optional(),
    audioUrl: z.union([z.string().min(1), z.literal(""), z.null()]).optional(),
    imageUrl: z.union([z.string().min(1), z.literal(""), z.null()]).optional(),
    orderNumber: z.number({
      required_error: "Order number is required",
    }),
    difficulty: z.enum(["easy", "medium", "hard"]).optional(),
    points: z.number().min(1).default(1),
    timeLimit: z.number().min(0).optional(),
    categoryIds: z.array(z.number()).optional(),
    vocabularyIds: z.array(z.number()).optional(),
  }),
});

export const updateQuestionSchema = z.object({
  params: z.object({
    questionId: z.string().transform(Number),
  }),
  body: z.object({
    lessonId: z.number().optional(),
    questionType: z.nativeEnum(QuestionType).optional(),
    instruction: z.string().optional(),
    questionText: z.string().optional(),
    contentJson: z.any().optional(),
    correctAnswer: z.any().optional(),
    explanation: z.string().optional(),
    audioUrl: z.union([z.string().min(1), z.literal(""), z.null()]).optional(),
    imageUrl: z.union([z.string().min(1), z.literal(""), z.null()]).optional(),
    orderNumber: z.number().optional(),
    difficulty: z.enum(["easy", "medium", "hard"]).optional(),
    points: z.number().min(1).optional(),
    timeLimit: z.number().min(0).optional(),
    categoryIds: z.array(z.number()).optional(),
    vocabularyIds: z.array(z.number()).optional(),
  }),
});

export const deleteQuestionSchema = z.object({
  params: z.object({
    questionId: z.string().transform(Number),
  }),
});

export const getQuestionsByTypeSchema = z.object({
  params: z.object({
    questionType: z.nativeEnum(QuestionType),
  }),
});

export const getQuestionsByDifficultySchema = z.object({
  params: z.object({
    difficulty: z.enum(["easy", "medium", "hard"]),
  }),
});
