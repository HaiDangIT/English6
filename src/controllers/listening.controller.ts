import type { Request, Response, NextFunction } from "express";
import { ListeningService } from "../services/listening.service.js";
import { asyncHandler } from "../utils/errorHandler.js";
import type { ApiResponse } from "../types/index.js";

export class ListeningController {
  private listeningService: ListeningService;

  constructor() {
    this.listeningService = new ListeningService();
  }

  getAllListeningContent = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const content = await this.listeningService.getAllListeningContent();

      const response: ApiResponse = {
        success: true,
        data: content,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getListeningContentById = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const listeningId = parseInt(req.params.listeningId!);

      const content = await this.listeningService.getListeningContentById(
        listeningId
      );

      const response: ApiResponse = {
        success: true,
        data: content,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getListeningContentByLessonId = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const lessonId = parseInt(req.params.lessonId!);

      const content = await this.listeningService.getListeningContentByLessonId(
        lessonId
      );

      const response: ApiResponse = {
        success: true,
        data: content,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  createListeningContent = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const content = await this.listeningService.createListeningContent(
        req.body
      );

      const response: ApiResponse = {
        success: true,
        data: content,
        message: "Listening content created successfully",
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    }
  );

  updateListeningContent = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const listeningId = parseInt(req.params.listeningId!);

      const content = await this.listeningService.updateListeningContent(
        listeningId,
        req.body
      );

      const response: ApiResponse = {
        success: true,
        data: content,
        message: "Listening content updated successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  deleteListeningContent = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const listeningId = parseInt(req.params.listeningId!);

      await this.listeningService.deleteListeningContent(listeningId);

      const response: ApiResponse = {
        success: true,
        message: "Listening content deleted successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );
}
