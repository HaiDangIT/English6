import { Router } from "express";
import { CategoryController } from "../controllers/category.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireClaim } from "../middleware/authorization.middleware.js";

const router = Router();
const categoryController = new CategoryController();

// Protected routes - Tất cả routes đều yêu cầu authentication
router.use(authenticate);

/**
 * @route   GET /api/categories
 * @desc    Lấy danh sách tất cả categories
 * @access  Private (Tất cả user đã đăng nhập)
 */
router.get("/", categoryController.getAllCategories);

/**
 * @route   GET /api/categories/:categoryId
 * @desc    Lấy category theo ID
 * @access  Private (Tất cả user đã đăng nhập)
 */
router.get("/:categoryId", categoryController.getCategoryById);

/**
 * @route   POST /api/categories
 * @desc    Tạo category mới
 * @access  Private (TEACHER, ADMIN)
 */
router.post(
  "/",
  requireClaim("MANAGE_CONTENT"),
  categoryController.createCategory
);

/**
 * @route   PUT /api/categories/:categoryId
 * @desc    Cập nhật category
 * @access  Private (TEACHER, ADMIN)
 */
router.put(
  "/:categoryId",
  requireClaim("MANAGE_CONTENT"),
  categoryController.updateCategory
);

/**
 * @route   DELETE /api/categories/:categoryId
 * @desc    Xóa category
 * @access  Private (ADMIN)
 */
router.delete(
  "/:categoryId",
  requireClaim("MANAGE_CONTENT"),
  categoryController.deleteCategory
);

/**
 * @route   GET /api/categories/:categoryId/questions
 * @desc    Lấy tất cả questions thuộc category
 * @access  Private (Tất cả user đã đăng nhập)
 */
router.get("/:categoryId/questions", categoryController.getQuestionsByCategory);

/**
 * @route   GET /api/categories/:categoryId/statistics
 * @desc    Lấy thống kê của category
 * @access  Private (TEACHER, ADMIN)
 */
router.get(
  "/:categoryId/statistics",
  requireClaim("MANAGE_CONTENT"),
  categoryController.getCategoryStatistics
);

export default router;
