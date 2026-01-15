import type { Request, Response, NextFunction } from "express";
import { AchievementService } from "../services/achievement.service.js";
import { asyncHandler } from "../utils/errorHandler.js";
import type { ApiResponse } from "../types/index.js";

export class AchievementController {
  private achievementService: AchievementService;

  constructor() {
    this.achievementService = new AchievementService();
  }

  getAllAchievements = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const achievements = await this.achievementService.getAllAchievements();

      const response: ApiResponse = {
        success: true,
        data: achievements,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getAchievementById = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { achievementId } = req.params;

      const achievement = await this.achievementService.getAchievementById(
        achievementId!
      );

      const response: ApiResponse = {
        success: true,
        data: achievement,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  createAchievement = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const achievement = await this.achievementService.createAchievement(
        req.body
      );

      const response: ApiResponse = {
        success: true,
        data: achievement,
        message: "Achievement created successfully",
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    }
  );

  updateAchievement = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { achievementId } = req.params;

      const achievement = await this.achievementService.updateAchievement(
        achievementId!,
        req.body
      );

      const response: ApiResponse = {
        success: true,
        data: achievement,
        message: "Achievement updated successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  deleteAchievement = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { achievementId } = req.params;

      await this.achievementService.deleteAchievement(achievementId!);

      const response: ApiResponse = {
        success: true,
        message: "Achievement deleted successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getUserAchievements = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { userId } = req.params;

      const achievements = await this.achievementService.getUserAchievements(
        userId!
      );

      const response: ApiResponse = {
        success: true,
        data: achievements,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  awardAchievement = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { userId, achievementId } = req.params;

      const achievement = await this.achievementService.awardAchievement(
        userId!,
        achievementId!
      );

      const response: ApiResponse = {
        success: true,
        data: achievement,
        message: "Achievement awarded successfully",
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    }
  );

  removeAchievement = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { userId, achievementId } = req.params;

      await this.achievementService.removeAchievement(userId!, achievementId!);

      const response: ApiResponse = {
        success: true,
        message: "Achievement removed successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getUsersWithAchievement = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { achievementId } = req.params;

      const users = await this.achievementService.getUsersWithAchievement(
        achievementId!
      );

      const response: ApiResponse = {
        success: true,
        data: users,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );
}
