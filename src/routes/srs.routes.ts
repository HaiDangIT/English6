import { Router } from "express";
import { SrsController } from "../controllers/srs.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();
const srsController = new SrsController();

/**
 * @route   GET /api/srs/users/:userId
 * @desc    Get all SRS items for a user
 * @access  Private
 */
router.get("/users/:userId", authenticate, srsController.getUserSrsItems);

/**
 * @route   GET /api/srs/users/:userId/due
 * @desc    Get due SRS items for review
 * @access  Private
 */
router.get("/users/:userId/due", authenticate, srsController.getDueItems);

/**
 * @route   GET /api/srs/users/:userId/statistics
 * @desc    Get SRS statistics for a user
 * @access  Private
 */
router.get(
  "/users/:userId/statistics",
  authenticate,
  srsController.getStatistics
);

/**
 * @route   GET /api/srs/:id
 * @desc    Get SRS item by ID
 * @access  Private
 */
router.get("/:id", authenticate, srsController.getSrsItemById);

/**
 * @route   POST /api/srs
 * @desc    Create a new SRS item
 * @access  Private
 */
router.post("/", authenticate, srsController.createSrsItem);

/**
 * @route   PUT /api/srs/:id
 * @desc    Update SRS item
 * @access  Private
 */
router.put("/:id", authenticate, srsController.updateSrsItem);

/**
 * @route   DELETE /api/srs/:id
 * @desc    Delete SRS item
 * @access  Private
 */
router.delete("/:id", authenticate, srsController.deleteSrsItem);

/**
 * @route   POST /api/srs/:id/review
 * @desc    Submit a review for an SRS item
 * @access  Private
 */
router.post("/:id/review", authenticate, srsController.reviewItem);

export default router;
