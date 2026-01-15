import type { Request, Response, NextFunction } from "express";
import { ProgressService } from "../services/progress.service.js";
import { asyncHandler } from "../utils/errorHandler.js";
import type { ApiResponse } from "../types/index.js";

export class ProgressController {
  private progressService: ProgressService;

  constructor() {
    this.progressService = new ProgressService();
  }

  getLessonProgress = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;
      const lessonId = parseInt(req.params.lessonId!);

      const progress = await this.progressService.getLessonProgress(
        userId,
        lessonId
      );

      const response: ApiResponse = {
        success: true,
        data: progress,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getAllLessonProgress = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;

      const progress = await this.progressService.getAllLessonProgress(userId);

      const response: ApiResponse = {
        success: true,
        data: progress,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getQuestionProgress = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;
      const questionId = parseInt(req.params.questionId!);

      const progress = await this.progressService.getQuestionProgress(
        userId,
        questionId
      );

      const response: ApiResponse = {
        success: true,
        data: progress,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getAllQuestionProgress = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;

      const progress = await this.progressService.getAllQuestionProgress(
        userId
      );

      const response: ApiResponse = {
        success: true,
        data: progress,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getOverallProgress = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;

      const progress = await this.progressService.getOverallProgress(userId);

      const response: ApiResponse = {
        success: true,
        data: progress,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getStatistics = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;

      const statistics = await this.progressService.getStatistics(userId);

      const response: ApiResponse = {
        success: true,
        data: statistics,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getProgressByUnit = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;
      const unitId = parseInt(req.params.unitId!);

      const progress = await this.progressService.getProgressByUnit(
        userId,
        unitId
      );

      const response: ApiResponse = {
        success: true,
        data: progress,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getProgressByBook = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;
      const bookId = parseInt(req.params.bookId!);

      const progress = await this.progressService.getProgressByBook(
        userId,
        bookId
      );

      const response: ApiResponse = {
        success: true,
        data: progress,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  updateLessonProgress = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;
      const lessonId = parseInt(req.params.lessonId!);
      const { completedPercent } = req.body;

      const progress = await this.progressService.updateLessonProgress(
        userId,
        lessonId,
        completedPercent
      );

      const response: ApiResponse = {
        success: true,
        data: progress,
        message: "Lesson progress updated successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  updateQuestionProgress = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;
      const questionId = parseInt(req.params.questionId!);
      const { isCorrect, userAnswerJson } = req.body;

      const progress = await this.progressService.updateQuestionProgress(
        userId,
        questionId,
        isCorrect,
        userAnswerJson
      );

      const response: ApiResponse = {
        success: true,
        data: progress,
        message: "Question progress updated successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );
}
