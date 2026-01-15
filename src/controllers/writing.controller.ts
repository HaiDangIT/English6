import type { Request, Response } from "express";
import { WritingService } from "../services/writing.service.js";
import { asyncHandler } from "../utils/errorHandler.js";

export class WritingController {
  private writingService: WritingService;

  constructor() {
    this.writingService = new WritingService();
  }

  getAll = asyncHandler(async (req: Request, res: Response) => {
    const contents = await this.writingService.getAll();
    res.json({
      success: true,
      data: contents,
    });
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id!);
    const content = await this.writingService.getById(id);
    res.json({
      success: true,
      data: content,
    });
  });

  getByLesson = asyncHandler(async (req: Request, res: Response) => {
    const lessonId = parseInt(req.params.lessonId!);
    const contents = await this.writingService.getByLesson(lessonId);
    res.json({
      success: true,
      data: contents,
    });
  });

  create = asyncHandler(async (req: Request, res: Response) => {
    const content = await this.writingService.create(req.body);
    res.status(201).json({
      success: true,
      message: "Writing content created successfully",
      data: content,
    });
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id!);
    const content = await this.writingService.update(id, req.body);
    res.json({
      success: true,
      message: "Writing content updated successfully",
      data: content,
    });
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id!);
    await this.writingService.delete(id);
    res.json({
      success: true,
      message: "Writing content deleted successfully",
    });
  });
}
