import type { Request, Response, NextFunction } from "express";
import { RoleService } from "../services/role.service.js";
import { asyncHandler } from "../utils/errorHandler.js";
import type { ApiResponse } from "../types/index.js";

export class RoleController {
  private roleService: RoleService;

  constructor() {
    this.roleService = new RoleService();
  }

  // ============================================
  // ROLE ENDPOINTS
  // ============================================
  getAllRoles = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const roles = await this.roleService.getAllRoles();

      const response: ApiResponse = {
        success: true,
        data: roles,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getRoleById = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const roleId = parseInt(req.params.roleId!);

      const role = await this.roleService.getRoleById(roleId);

      const response: ApiResponse = {
        success: true,
        data: role,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  createRole = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const role = await this.roleService.createRole(req.body);

      const response: ApiResponse = {
        success: true,
        data: role,
        message: "Role created successfully",
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    }
  );

  updateRole = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const roleId = parseInt(req.params.roleId!);

      const role = await this.roleService.updateRole(roleId, req.body);

      const response: ApiResponse = {
        success: true,
        data: role,
        message: "Role updated successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  deleteRole = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const roleId = parseInt(req.params.roleId!);

      await this.roleService.deleteRole(roleId);

      const response: ApiResponse = {
        success: true,
        message: "Role deleted successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getRoleClaims = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const roleId = parseInt(req.params.roleId!);

      const claims = await this.roleService.getRoleClaims(roleId);

      const response: ApiResponse = {
        success: true,
        data: claims,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  // ============================================
  // CLAIM ENDPOINTS
  // ============================================
  getAllClaims = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const claims = await this.roleService.getAllClaims();

      const response: ApiResponse = {
        success: true,
        data: claims,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getClaimById = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const claimId = parseInt(req.params.claimId!);

      const claim = await this.roleService.getClaimById(claimId);

      const response: ApiResponse = {
        success: true,
        data: claim,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  createClaim = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const claim = await this.roleService.createClaim(req.body);

      const response: ApiResponse = {
        success: true,
        data: claim,
        message: "Claim created successfully",
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    }
  );

  updateClaim = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const claimId = parseInt(req.params.claimId!);

      const claim = await this.roleService.updateClaim(claimId, req.body);

      const response: ApiResponse = {
        success: true,
        data: claim,
        message: "Claim updated successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  deleteClaim = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const claimId = parseInt(req.params.claimId!);

      await this.roleService.deleteClaim(claimId);

      const response: ApiResponse = {
        success: true,
        message: "Claim deleted successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  // ============================================
  // ROLE-CLAIM ENDPOINTS
  // ============================================
  assignClaimToRole = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const roleId = parseInt(req.params.roleId!);
      const claimId = parseInt(req.params.claimId!);

      const roleClaim = await this.roleService.assignClaimToRole(
        roleId,
        claimId
      );

      const response: ApiResponse = {
        success: true,
        data: roleClaim,
        message: "Claim assigned to role successfully",
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    }
  );

  removeClaimFromRole = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const roleId = parseInt(req.params.roleId!);
      const claimId = parseInt(req.params.claimId!);

      await this.roleService.removeClaimFromRole(roleId, claimId);

      const response: ApiResponse = {
        success: true,
        message: "Claim removed from role successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );
}
