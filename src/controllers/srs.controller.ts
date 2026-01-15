import type { Request, Response, NextFunction } from "express";
import { SrsService } from "../services/srs.service.js";
import { asyncHandler } from "../utils/errorHandler.js";
import type { ApiResponse } from "../types/index.js";

export class SrsController {
  private srsService: SrsService;

  constructor() {
    this.srsService = new SrsService();
  }

  getUserSrsItems = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { userId } = req.params;

      const items = await this.srsService.getUserSrsItems(userId!);

      const response: ApiResponse = {
        success: true,
        data: items,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getSrsItemById = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;

      const item = await this.srsService.getSrsItemById(id!);

      const response: ApiResponse = {
        success: true,
        data: item,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getDueItems = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { userId } = req.params;

      const items = await this.srsService.getDueItems(userId!);

      const response: ApiResponse = {
        success: true,
        data: items,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  createSrsItem = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const item = await this.srsService.createSrsItem(req.body);

      const response: ApiResponse = {
        success: true,
        data: item,
        message: "SRS item created successfully",
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    }
  );

  updateSrsItem = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;

      const item = await this.srsService.updateSrsItem(id!, req.body);

      const response: ApiResponse = {
        success: true,
        data: item,
        message: "SRS item updated successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  deleteSrsItem = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;

      await this.srsService.deleteSrsItem(id!);

      const response: ApiResponse = {
        success: true,
        message: "SRS item deleted successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  reviewItem = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;
      const { quality } = req.body;

      const item = await this.srsService.reviewItem(id!, quality);

      const response: ApiResponse = {
        success: true,
        data: item,
        message: "Review completed successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getStatistics = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { userId } = req.params;

      const stats = await this.srsService.getStatistics(userId!);

      const response: ApiResponse = {
        success: true,
        data: stats,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );
}
