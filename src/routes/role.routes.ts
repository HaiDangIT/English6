import { Router } from "express";
import { RoleController } from "../controllers/role.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireClaim } from "../middleware/authorization.middleware.js";

const router = Router();
const roleController = new RoleController();

// ============================================
// ROLE ROUTES
// ============================================

/**
 * @route   GET /api/roles
 * @desc    Get all roles
 * @access  Private (Admin)
 */
router.get(
  "/",
  authenticate,
  requireClaim("MANAGE_USERS"),
  roleController.getAllRoles
);

/**
 * @route   GET /api/roles/:roleId
 * @desc    Get role by ID
 * @access  Private (Admin)
 */
router.get(
  "/:roleId",
  authenticate,
  requireClaim("MANAGE_USERS"),
  roleController.getRoleById
);

/**
 * @route   POST /api/roles
 * @desc    Create a new role
 * @access  Private (Admin)
 */
router.post(
  "/",
  authenticate,
  requireClaim("MANAGE_USERS"),
  roleController.createRole
);

/**
 * @route   PUT /api/roles/:roleId
 * @desc    Update role
 * @access  Private (Admin)
 */
router.put(
  "/:roleId",
  authenticate,
  requireClaim("MANAGE_USERS"),
  roleController.updateRole
);

/**
 * @route   DELETE /api/roles/:roleId
 * @desc    Delete role
 * @access  Private (Admin)
 */
router.delete(
  "/:roleId",
  authenticate,
  requireClaim("MANAGE_USERS"),
  roleController.deleteRole
);

/**
 * @route   GET /api/roles/:roleId/claims
 * @desc    Get claims for a role
 * @access  Private (Admin)
 */
router.get(
  "/:roleId/claims",
  authenticate,
  requireClaim("MANAGE_USERS"),
  roleController.getRoleClaims
);

/**
 * @route   POST /api/roles/:roleId/claims/:claimId
 * @desc    Assign claim to role
 * @access  Private (Admin)
 */
router.post(
  "/:roleId/claims/:claimId",
  authenticate,
  requireClaim("MANAGE_USERS"),
  roleController.assignClaimToRole
);

/**
 * @route   DELETE /api/roles/:roleId/claims/:claimId
 * @desc    Remove claim from role
 * @access  Private (Admin)
 */
router.delete(
  "/:roleId/claims/:claimId",
  authenticate,
  requireClaim("MANAGE_USERS"),
  roleController.removeClaimFromRole
);

// ============================================
// CLAIM ROUTES
// ============================================

/**
 * @route   GET /api/roles/claims/all
 * @desc    Get all claims
 * @access  Private (Admin)
 */
router.get(
  "/claims/all",
  authenticate,
  requireClaim("MANAGE_USERS"),
  roleController.getAllClaims
);

/**
 * @route   GET /api/roles/claims/:claimId
 * @desc    Get claim by ID
 * @access  Private (Admin)
 */
router.get(
  "/claims/:claimId",
  authenticate,
  requireClaim("MANAGE_USERS"),
  roleController.getClaimById
);

/**
 * @route   POST /api/roles/claims
 * @desc    Create a new claim
 * @access  Private (Admin)
 */
router.post(
  "/claims",
  authenticate,
  requireClaim("MANAGE_USERS"),
  roleController.createClaim
);

/**
 * @route   PUT /api/roles/claims/:claimId
 * @desc    Update claim
 * @access  Private (Admin)
 */
router.put(
  "/claims/:claimId",
  authenticate,
  requireClaim("MANAGE_USERS"),
  roleController.updateClaim
);

/**
 * @route   DELETE /api/roles/claims/:claimId
 * @desc    Delete claim
 * @access  Private (Admin)
 */
router.delete(
  "/claims/:claimId",
  authenticate,
  requireClaim("MANAGE_USERS"),
  roleController.deleteClaim
);

export default router;

