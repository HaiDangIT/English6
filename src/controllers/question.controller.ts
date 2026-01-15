import type { Request, Response, NextFunction } from "express";
import { QuestionService } from "../services/question.service.js";
import { asyncHandler } from "../utils/errorHandler.js";
import type { ApiResponse } from "../types/index.js";

export class QuestionController {
  private questionService: QuestionService;

  constructor() {
    this.questionService = new QuestionService();
  }

  getQuestionById = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const questionId = parseInt(req.params.questionId!);

      const question = await this.questionService.getQuestionById(questionId);

      const response: ApiResponse = {
        success: true,
        data: question,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getQuestionsByLesson = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const lessonId = parseInt(req.params.lessonId!);
      const userId = req.user?.userId;

      const questions = await this.questionService.getQuestionsByLesson(
        lessonId,
        userId
      );

      const response: ApiResponse = {
        success: true,
        data: questions,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  submitAnswer = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;
      const submission = req.body;

      const result = await this.questionService.submitAnswer(
        userId,
        submission
      );

      const response: ApiResponse = {
        success: true,
        data: result,
        message: result.isCorrect ? "Correct answer!" : "Incorrect answer",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getUserQuestionResult = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.user!.userId;
      const questionId = parseInt(req.params.questionId!);

      const result = await this.questionService.getUserQuestionResult(
        userId,
        questionId
      );

      const response: ApiResponse = {
        success: true,
        data: result,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getAllQuestions = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const questions = await this.questionService.getAllQuestions();

      const response: ApiResponse = {
        success: true,
        data: questions,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  createQuestion = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const data = req.body;

      const question = await this.questionService.createQuestion(data);

      const response: ApiResponse = {
        success: true,
        data: question,
        message: "Question created successfully",
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    }
  );

  updateQuestion = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const questionId = parseInt(req.params.questionId!);
      const data = req.body;

      const question = await this.questionService.updateQuestion(
        questionId,
        data
      );

      const response: ApiResponse = {
        success: true,
        data: question,
        message: "Question updated successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  deleteQuestion = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const questionId = parseInt(req.params.questionId!);

      await this.questionService.deleteQuestion(questionId);

      const response: ApiResponse = {
        success: true,
        message: "Question deleted successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getQuestionsByType = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const questionType = req.params.questionType as any;

      const questions = await this.questionService.getQuestionsByType(
        questionType
      );

      const response: ApiResponse = {
        success: true,
        data: questions,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getQuestionsByDifficulty = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const difficulty = req.params.difficulty!;

      const questions = await this.questionService.getQuestionsByDifficulty(
        difficulty
      );

      const response: ApiResponse = {
        success: true,
        data: questions,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );
}
