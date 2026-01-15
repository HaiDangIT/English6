import {
  AchievementRepository,
  UserAchievementRepository,
} from "../repositories/achievement.repository.js";
import { AppError } from "../utils/errors.js";

export class AchievementService {
  private achievementRepository: AchievementRepository;
  private userAchievementRepository: UserAchievementRepository;

  constructor() {
    this.achievementRepository = new AchievementRepository();
    this.userAchievementRepository = new UserAchievementRepository();
  }

  async getAllAchievements() {
    return this.achievementRepository.findAll();
  }

  async getAchievementById(achievementId: string) {
    const achievement = await this.achievementRepository.findById(
      achievementId
    );
    if (!achievement) {
      throw new AppError("Achievement not found", 404);
    }
    return achievement;
  }

  async createAchievement(data: {
    title: string;
    description?: string;
    iconUrl?: string;
    requirement?: any;
  }) {
    return this.achievementRepository.create(data);
  }

  async updateAchievement(
    achievementId: string,
    data: {
      title?: string;
      description?: string;
      iconUrl?: string;
      requirement?: any;
    }
  ) {
    const achievement = await this.achievementRepository.findById(
      achievementId
    );
    if (!achievement) {
      throw new AppError("Achievement not found", 404);
    }
    return this.achievementRepository.update(achievementId, data);
  }

  async deleteAchievement(achievementId: string) {
    const achievement = await this.achievementRepository.findById(
      achievementId
    );
    if (!achievement) {
      throw new AppError("Achievement not found", 404);
    }
    return this.achievementRepository.delete(achievementId);
  }

  async getUserAchievements(userId: string) {
    return this.userAchievementRepository.findByUserId(userId);
  }

  async awardAchievement(userId: string, achievementId: string) {
    // Check if achievement exists
    const achievement = await this.achievementRepository.findById(
      achievementId
    );
    if (!achievement) {
      throw new AppError("Achievement not found", 404);
    }

    // Check if user already has this achievement
    const hasAchievement = await this.userAchievementRepository.hasAchievement(
      userId,
      achievementId
    );
    if (hasAchievement) {
      throw new AppError("User already has this achievement", 400);
    }

    return this.userAchievementRepository.awardAchievement(
      userId,
      achievementId
    );
  }

  async removeAchievement(userId: string, achievementId: string) {
    const hasAchievement = await this.userAchievementRepository.hasAchievement(
      userId,
      achievementId
    );
    if (!hasAchievement) {
      throw new AppError("User does not have this achievement", 404);
    }

    return this.userAchievementRepository.removeAchievement(
      userId,
      achievementId
    );
  }

  async getUsersWithAchievement(achievementId: string) {
    const achievement = await this.achievementRepository.findById(
      achievementId
    );
    if (!achievement) {
      throw new AppError("Achievement not found", 404);
    }
    return this.achievementRepository.getUsersWithAchievement(achievementId);
  }
}
