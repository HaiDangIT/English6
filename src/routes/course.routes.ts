import { Router } from "express";
import { CourseController } from "../controllers/course.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireClaim } from "../middleware/authorization.middleware.js";

const router = Router();
const courseController = new CourseController();

// ============================================
// GRADE ROUTES
// ============================================

/**
 * @route   GET /api/courses/grades
 * @desc    Get all grades
 * @access  Public
 */
router.get("/grades", courseController.getAllGrades);

/**
 * @route   GET /api/courses/grades/:gradeId
 * @desc    Get grade by ID
 * @access  Public
 */
router.get("/grades/:gradeId", courseController.getGradeById);

/**
 * @route   POST /api/courses/grades
 * @desc    Create a new grade
 * @access  Private (Admin/Teacher)
 */
router.post(
  "/grades",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  courseController.createGrade
);

/**
 * @route   PUT /api/courses/grades/:gradeId
 * @desc    Update grade
 * @access  Private (Admin/Teacher)
 */
router.put(
  "/grades/:gradeId",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  courseController.updateGrade
);

/**
 * @route   DELETE /api/courses/grades/:gradeId
 * @desc    Delete grade
 * @access  Private (Admin/Teacher)
 */
router.delete(
  "/grades/:gradeId",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  courseController.deleteGrade
);

/**
 * @route   GET /api/courses/grades/:gradeId/books
 * @desc    Get books by grade
 * @access  Public
 */
router.get("/grades/:gradeId/books", courseController.getBooksByGrade);

// ============================================
// BOOK ROUTES
// ============================================

/**
 * @route   GET /api/courses/books
 * @desc    Get all books
 * @access  Public
 */
router.get("/books", courseController.getAllBooks);

/**
 * @route   GET /api/courses/books/:bookId
 * @desc    Get book by ID
 * @access  Public
 */
router.get("/books/:bookId", courseController.getBookById);

/**
 * @route   POST /api/courses/books
 * @desc    Create a new book
 * @access  Private (Admin/Teacher)
 */
router.post(
  "/books",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  courseController.createBook
);

/**
 * @route   PUT /api/courses/books/:bookId
 * @desc    Update book
 * @access  Private (Admin/Teacher)
 */
router.put(
  "/books/:bookId",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  courseController.updateBook
);

/**
 * @route   DELETE /api/courses/books/:bookId
 * @desc    Delete book
 * @access  Private (Admin/Teacher)
 */
router.delete(
  "/books/:bookId",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  courseController.deleteBook
);

/**
 * @route   GET /api/courses/books/:bookId/units
 * @desc    Get units by book
 * @access  Public
 */
router.get("/books/:bookId/units", courseController.getUnitsByBook);

// ============================================
// UNIT ROUTES
// ============================================

/**
 * @route   GET /api/courses/units
 * @desc    Get all units
 * @access  Public
 */
router.get("/units", courseController.getAllUnits);

/**
 * @route   GET /api/courses/units/:unitId
 * @desc    Get unit by ID
 * @access  Public
 */
router.get("/units/:unitId", courseController.getUnitById);

/**
 * @route   POST /api/courses/units
 * @desc    Create a new unit
 * @access  Private (Admin/Teacher)
 */
router.post(
  "/units",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  courseController.createUnit
);

/**
 * @route   PUT /api/courses/units/:unitId
 * @desc    Update unit
 * @access  Private (Admin/Teacher)
 */
router.put(
  "/units/:unitId",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  courseController.updateUnit
);

/**
 * @route   DELETE /api/courses/units/:unitId
 * @desc    Delete unit
 * @access  Private (Admin/Teacher)
 */
router.delete(
  "/units/:unitId",
  authenticate,
  requireClaim("MANAGE_CONTENT"),
  courseController.deleteUnit
);

/**
 * @route   GET /api/courses/units/:unitId/lessons
 * @desc    Get lessons by unit
 * @access  Public
 */
router.get("/units/:unitId/lessons", courseController.getLessonsByUnit);

export default router;

