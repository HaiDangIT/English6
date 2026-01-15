import type { Request, Response } from "express";
import { CategoryService } from "../services/category.service.js";
import { asyncHandler } from "../utils/errorHandler.js";

export class CategoryController {
  private categoryService: CategoryService;

  constructor() {
    this.categoryService = new CategoryService();
  }

  /**
   * @swagger
   * /api/categories:
   *   get:
   *     summary: Lấy danh sách tất cả categories
   *     tags: [Categories]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lấy danh sách categories thành công
   */
  getAllCategories = asyncHandler(async (req: Request, res: Response) => {
    const categories = await this.categoryService.getAllCategories();
    res.json({
      success: true,
      message: "Categories retrieved successfully",
      data: categories,
      total: categories.length,
    });
  });

  /**
   * @swagger
   * /api/categories/{categoryId}:
   *   get:
   *     summary: Lấy category theo ID
   *     tags: [Categories]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: categoryId
   *         required: true
   *         schema:
   *           type: integer
   *     responses:
   *       200:
   *         description: Lấy category thành công
   *       404:
   *         description: Không tìm thấy category
   */
  getCategoryById = asyncHandler(async (req: Request, res: Response) => {
    const categoryId = parseInt(req.params.categoryId!);
    const category = await this.categoryService.getCategoryById(categoryId);
    res.json({
      success: true,
      message: "Category retrieved successfully",
      data: category,
    });
  });

  /**
   * @swagger
   * /api/categories:
   *   post:
   *     summary: Tạo category mới
   *     tags: [Categories]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - name
   *             properties:
   *               name:
   *                 type: string
   *                 example: "Grammar"
   *               description:
   *                 type: string
   *                 example: "Questions about English grammar"
   *     responses:
   *       201:
   *         description: Tạo category thành công
   *       400:
   *         description: Dữ liệu không hợp lệ
   *       401:
   *         description: Chưa xác thực
   */
  createCategory = asyncHandler(async (req: Request, res: Response) => {
    const category = await this.categoryService.createCategory(req.body);
    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  });

  /**
   * @swagger
   * /api/categories/{categoryId}:
   *   put:
   *     summary: Cập nhật category
   *     tags: [Categories]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: categoryId
   *         required: true
   *         schema:
   *           type: integer
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               name:
   *                 type: string
   *               description:
   *                 type: string
   *     responses:
   *       200:
   *         description: Cập nhật category thành công
   *       404:
   *         description: Không tìm thấy category
   */
  updateCategory = asyncHandler(async (req: Request, res: Response) => {
    const categoryId = parseInt(req.params.categoryId!);
    const category = await this.categoryService.updateCategory(
      categoryId,
      req.body
    );
    res.json({
      success: true,
      message: "Category updated successfully",
      data: category,
    });
  });

  /**
   * @swagger
   * /api/categories/{categoryId}:
   *   delete:
   *     summary: Xóa category
   *     tags: [Categories]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: categoryId
   *         required: true
   *         schema:
   *           type: integer
   *     responses:
   *       200:
   *         description: Xóa category thành công
   *       404:
   *         description: Không tìm thấy category
   */
  deleteCategory = asyncHandler(async (req: Request, res: Response) => {
    const categoryId = parseInt(req.params.categoryId!);
    await this.categoryService.deleteCategory(categoryId);
    res.json({
      success: true,
      message: "Category deleted successfully",
    });
  });

  /**
   * @swagger
   * /api/categories/{categoryId}/questions:
   *   get:
   *     summary: Lấy tất cả questions thuộc category
   *     tags: [Categories]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: categoryId
   *         required: true
   *         schema:
   *           type: integer
   *     responses:
   *       200:
   *         description: Lấy danh sách questions thành công
   */
  getQuestionsByCategory = asyncHandler(async (req: Request, res: Response) => {
    const categoryId = parseInt(req.params.categoryId!);
    const questions = await this.categoryService.getQuestionsByCategory(
      categoryId
    );
    res.json({
      success: true,
      message: "Questions retrieved successfully",
      data: questions,
      total: questions.length,
    });
  });

  /**
   * @swagger
   * /api/categories/{categoryId}/statistics:
   *   get:
   *     summary: Lấy thống kê của category
   *     tags: [Categories]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: categoryId
   *         required: true
   *         schema:
   *           type: integer
   *     responses:
   *       200:
   *         description: Lấy thống kê thành công
   */
  getCategoryStatistics = asyncHandler(async (req: Request, res: Response) => {
    const categoryId = parseInt(req.params.categoryId!);
    const stats = await this.categoryService.getCategoryStatistics(categoryId);
    res.json({
      success: true,
      message: "Statistics retrieved successfully",
      data: stats,
    });
  });
}
