import { z } from "zod";
import { LessonType } from "@prisma/client";

export const getLessonSchema = z.object({
  params: z.object({
    lessonId: z.string().transform(Number),
  }),
});

export const getLessonsByUnitSchema = z.object({
  params: z.object({
    unitId: z.string().transform(Number),
  }),
});

export const updateProgressSchema = z.object({
  params: z.object({
    lessonId: z.string().transform(Number),
  }),
  body: z.object({
    completedPercent: z
      .number({
        required_error: "Completed percent is required",
      })
      .min(0, "Completed percent must be at least 0")
      .max(100, "Completed percent cannot exceed 100"),
  }),
});

export const createLessonSchema = z.object({
  body: z.object({
    unitId: z.number({
      required_error: "Unit ID is required",
    }),
    title: z
      .string({
        required_error: "Title is required",
      })
      .min(1, "Title cannot be empty"),
    lessonType: z.nativeEnum(LessonType, {
      required_error: "Lesson type is required",
    }),
    orderNumber: z.number({
      required_error: "Order number is required",
    }),
  }),
});

export const updateLessonSchema = z.object({
  params: z.object({
    lessonId: z.string().transform(Number),
  }),
  body: z.object({
    unitId: z.number().optional(),
    title: z.string().min(1).optional(),
    lessonType: z.nativeEnum(LessonType).optional(),
    orderNumber: z.number().optional(),
  }),
});

export const deleteLessonSchema = z.object({
  params: z.object({
    lessonId: z.string().transform(Number),
  }),
});
