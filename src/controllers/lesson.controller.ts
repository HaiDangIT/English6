import type { Request, Response, NextFunction } from "express";
import { LessonService } from "../services/lesson.service.js";
import { asyncHandler } from "../utils/errorHandler.js";
import type { ApiResponse } from "../types/index.js";

export class LessonController {
  private lessonService: LessonService;

  constructor() {
    this.lessonService = new LessonService();
  }

  getLessonById = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const lessonId = parseInt(req.params.lessonId!);
      const userId = req.user?.userId;

      const result = await this.lessonService.getLessonById(lessonId, userId);

      const response: ApiResponse = {
        success: true,
        data: result,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getLessonsByUnit = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const unitId = parseInt(req.params.unitId!);
      const userId = req.user?.userId;

      const lessons = await this.lessonService.getLessonsByUnit(unitId, userId);

      const response: ApiResponse = {
        success: true,
        data: lessons,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getAllLessons = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const lessons = await this.lessonService.getAllLessons();

      const response: ApiResponse = {
        success: true,
        data: lessons,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  updateProgress = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;
      const lessonId = parseInt(req.params.lessonId!);
      const { completedPercent } = req.body;

      const progress = await this.lessonService.updateProgress(
        userId,
        lessonId,
        completedPercent
      );

      const response: ApiResponse = {
        success: true,
        data: progress,
        message: "Progress updated successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getListeningContent = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const lessonId = parseInt(req.params.lessonId!);

      const content = await this.lessonService.getListeningContent(lessonId);

      const response: ApiResponse = {
        success: true,
        data: content,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getReadingContent = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const lessonId = parseInt(req.params.lessonId!);

      const content = await this.lessonService.getReadingContent(lessonId);

      const response: ApiResponse = {
        success: true,
        data: content,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getGrammarContent = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const lessonId = parseInt(req.params.lessonId!);

      const content = await this.lessonService.getGrammarContent(lessonId);

      const response: ApiResponse = {
        success: true,
        data: content,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getSpeakingContent = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const lessonId = parseInt(req.params.lessonId!);

      const content = await this.lessonService.getSpeakingContent(lessonId);

      const response: ApiResponse = {
        success: true,
        data: content,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getWritingContent = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const lessonId = parseInt(req.params.lessonId!);

      const content = await this.lessonService.getWritingContent(lessonId);

      const response: ApiResponse = {
        success: true,
        data: content,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getVocabularyContent = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const lessonId = parseInt(req.params.lessonId!);

      const content = await this.lessonService.getVocabularyContent(lessonId);

      const response: ApiResponse = {
        success: true,
        data: content,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  createLesson = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const data = req.body;

      const lesson = await this.lessonService.createLesson(data);

      const response: ApiResponse = {
        success: true,
        data: lesson,
        message: "Lesson created successfully",
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    }
  );

  updateLesson = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const lessonId = parseInt(req.params.lessonId!);
      const data = req.body;

      const lesson = await this.lessonService.updateLesson(lessonId, data);

      const response: ApiResponse = {
        success: true,
        data: lesson,
        message: "Lesson updated successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  deleteLesson = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const lessonId = parseInt(req.params.lessonId!);

      await this.lessonService.deleteLesson(lessonId);

      const response: ApiResponse = {
        success: true,
        message: "Lesson deleted successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );
}
