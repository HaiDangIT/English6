import type { Request, Response } from "express";
import { SpeakingService } from "../services/speaking.service.js";
import { asyncHandler } from "../utils/errorHandler.js";

export class SpeakingController {
  private speakingService: SpeakingService;

  constructor() {
    this.speakingService = new SpeakingService();
  }

  getAll = asyncHandler(async (req: Request, res: Response) => {
    const contents = await this.speakingService.getAll();
    res.json({
      success: true,
      data: contents,
    });
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id!);
    const content = await this.speakingService.getById(id);
    res.json({
      success: true,
      data: content,
    });
  });

  getByLesson = asyncHandler(async (req: Request, res: Response) => {
    const lessonId = parseInt(req.params.lessonId!);
    const contents = await this.speakingService.getByLesson(lessonId);
    res.json({
      success: true,
      data: contents,
    });
  });

  create = asyncHandler(async (req: Request, res: Response) => {
    const content = await this.speakingService.create(req.body);
    res.status(201).json({
      success: true,
      message: "Speaking content created successfully",
      data: content,
    });
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id!);
    const content = await this.speakingService.update(id, req.body);
    res.json({
      success: true,
      message: "Speaking content updated successfully",
      data: content,
    });
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id!);
    await this.speakingService.delete(id);
    res.json({
      success: true,
      message: "Speaking content deleted successfully",
    });
  });
}
