import { Router } from "express";
import { AuthController } from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireClaim } from "../middleware/authorization.middleware.js";
import { validate } from "../middleware/validation.middleware.js";
import {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
  requestOtpSchema,
  loginWithOtpSchema,
} from "../validators/auth.validator.js";

const router = Router();
const authController = new AuthController();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post("/register", validate(registerSchema), authController.register);

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post("/login", validate(loginSchema), authController.login);

/**
 * @route   GET /api/auth/profile
 * @desc    Get current user profile
 * @access  Private
 */
router.get("/profile", authenticate, authController.getProfile);

/**
 * @route   PUT /api/auth/profile
 * @desc    Update user profile
 * @access  Private
 */
router.put(
  "/profile",
  authenticate,
  validate(updateProfileSchema),
  authController.updateProfile
);

/**
 * @route   POST /api/auth/change-password
 * @desc    Change user password
 * @access  Private
 */
router.post(
  "/change-password",
  authenticate,
  validate(changePasswordSchema),
  authController.changePassword
);

// ============================================
// OTP AUTHENTICATION ROUTES
// ============================================

/**
 * @route   POST /api/auth/request-otp
 * @desc    Request OTP code to be sent to email
 * @access  Public
 */
router.post(
  "/request-otp",
  validate(requestOtpSchema),
  authController.requestOTP
);

/**
 * @route   POST /api/auth/login-otp
 * @desc    Login with email, password, and OTP
 * @access  Public
 */
router.post(
  "/login-otp",
  validate(loginWithOtpSchema),
  authController.loginWithOTP
);

// ============================================
// ADMIN ROUTES
// ============================================

/**
 * @route   GET /api/auth/users
 * @desc    Get all users
 * @access  Private - requires MANAGE_USERS claim
 */
router.get(
  "/users",
  authenticate,
  requireClaim("MANAGE_USERS"),
  authController.getAllUsers
);

/**
 * @route   GET /api/auth/users/:userId
 * @desc    Get user by ID
 * @access  Private - requires MANAGE_USERS claim
 */
router.get(
  "/users/:userId",
  authenticate,
  requireClaim("MANAGE_USERS"),
  authController.getUserById
);

/**
 * @route   PUT /api/auth/users/:userId
 * @desc    Update user by ID
 * @access  Private - requires MANAGE_USERS claim
 */
router.put(
  "/users/:userId",
  authenticate,
  requireClaim("MANAGE_USERS"),
  authController.updateUser
);

/**
 * @route   DELETE /api/auth/users/:userId
 * @desc    Delete user by ID
 * @access  Private - requires MANAGE_USERS claim
 */
router.delete(
  "/users/:userId",
  authenticate,
  requireClaim("MANAGE_USERS"),
  authController.deleteUser
);

export default router;
