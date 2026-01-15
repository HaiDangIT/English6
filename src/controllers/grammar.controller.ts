import type { Request, Response } from "express";
import { GrammarService } from "../services/grammar.service.js";
import { asyncHandler } from "../utils/errorHandler.js";

export class GrammarController {
  private grammarService: GrammarService;

  constructor() {
    this.grammarService = new GrammarService();
  }

  getAll = asyncHandler(async (req: Request, res: Response) => {
    const contents = await this.grammarService.getAll();
    res.json({
      success: true,
      data: contents,
    });
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id!);
    const content = await this.grammarService.getById(id);
    res.json({
      success: true,
      data: content,
    });
  });

  getByLesson = asyncHandler(async (req: Request, res: Response) => {
    const lessonId = parseInt(req.params.lessonId!);
    const contents = await this.grammarService.getByLesson(lessonId);
    res.json({
      success: true,
      data: contents,
    });
  });

  create = asyncHandler(async (req: Request, res: Response) => {
    const content = await this.grammarService.create(req.body);
    res.status(201).json({
      success: true,
      message: "Grammar content created successfully",
      data: content,
    });
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id!);
    const content = await this.grammarService.update(id, req.body);
    res.json({
      success: true,
      message: "Grammar content updated successfully",
      data: content,
    });
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id!);
    await this.grammarService.delete(id);
    res.json({
      success: true,
      message: "Grammar content deleted successfully",
    });
  });
}
