import { CategoryRepository } from "../repositories/category.repository.js";
import { AppError } from "../utils/errors.js";

export class CategoryService {
  private categoryRepository: CategoryRepository;

  constructor() {
    this.categoryRepository = new CategoryRepository();
  }

  async getAllCategories() {
    return this.categoryRepository.findAll();
  }

  async getCategoryById(categoryId: number) {
    const category = await this.categoryRepository.findById(categoryId);
    if (!category) {
      throw new AppError("Category not found", 404);
    }
    return category;
  }

  async getCategoryByName(name: string) {
    const category = await this.categoryRepository.findByName(name);
    if (!category) {
      throw new AppError("Category not found", 404);
    }
    return category;
  }

  async createCategory(data: { name: string; description?: string }) {
    // Check if category already exists
    const existing = await this.categoryRepository.findByName(data.name);
    if (existing) {
      throw new AppError("Category already exists", 400);
    }

    return this.categoryRepository.create(data);
  }

  async updateCategory(
    categoryId: number,
    data: { name?: string; description?: string }
  ) {
    const category = await this.categoryRepository.findById(categoryId);
    if (!category) {
      throw new AppError("Category not found", 404);
    }

    // If updating name, check if new name already exists
    if (data.name && data.name !== category.name) {
      const existing = await this.categoryRepository.findByName(data.name);
      if (existing) {
        throw new AppError("Category name already exists", 400);
      }
    }

    return this.categoryRepository.update(categoryId, data);
  }

  async deleteCategory(categoryId: number) {
    const category = await this.categoryRepository.findById(categoryId);
    if (!category) {
      throw new AppError("Category not found", 404);
    }

    return this.categoryRepository.delete(categoryId);
  }

  async getQuestionsByCategory(categoryId: number) {
    const category = await this.categoryRepository.findById(categoryId);
    if (!category) {
      throw new AppError("Category not found", 404);
    }

    return this.categoryRepository.getQuestionsByCategory(categoryId);
  }

  async getCategoryStatistics(categoryId: number) {
    const category = await this.categoryRepository.findById(categoryId);
    if (!category) {
      throw new AppError("Category not found", 404);
    }

    return this.categoryRepository.getStatistics(categoryId);
  }

  async linkQuestionToCategory(questionId: number, categoryId: number) {
    const category = await this.categoryRepository.findById(categoryId);
    if (!category) {
      throw new AppError("Category not found", 404);
    }

    return this.categoryRepository.linkToQuestion(categoryId, questionId);
  }

  async unlinkQuestionFromCategory(questionId: number, categoryId: number) {
    return this.categoryRepository.unlinkFromQuestion(categoryId, questionId);
  }
}
