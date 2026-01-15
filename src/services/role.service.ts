import {
  RoleRepository,
  ClaimRepository,
  RoleClaimRepository,
} from "../repositories/role.repository.js";
import { AppError } from "../utils/errors.js";

export class RoleService {
  private roleRepository: RoleRepository;
  private claimRepository: ClaimRepository;
  private roleClaimRepository: RoleClaimRepository;

  constructor() {
    this.roleRepository = new RoleRepository();
    this.claimRepository = new ClaimRepository();
    this.roleClaimRepository = new RoleClaimRepository();
  }

  // Role operations
  async getAllRoles() {
    return this.roleRepository.findAll();
  }

  async getRoleById(roleId: number) {
    const role = await this.roleRepository.findById(roleId);
    if (!role) {
      throw new AppError("Role not found", 404);
    }
    return role;
  }

  async getRoleByName(name: string) {
    const role = await this.roleRepository.findByName(name);
    if (!role) {
      throw new AppError("Role not found", 404);
    }
    return role;
  }

  async createRole(data: { name: string; description?: string }) {
    // Check if role with same name exists
    const existing = await this.roleRepository.findByName(data.name);
    if (existing) {
      throw new AppError("Role with this name already exists", 400);
    }
    return this.roleRepository.create(data);
  }

  async updateRole(
    roleId: number,
    data: { name?: string; description?: string }
  ) {
    const role = await this.roleRepository.findById(roleId);
    if (!role) {
      throw new AppError("Role not found", 404);
    }

    // Check if new name conflicts with existing role
    if (data.name && data.name !== role.name) {
      const existing = await this.roleRepository.findByName(data.name);
      if (existing) {
        throw new AppError("Role with this name already exists", 400);
      }
    }

    return this.roleRepository.update(roleId, data);
  }

  async deleteRole(roleId: number) {
    const role = await this.roleRepository.findById(roleId);
    if (!role) {
      throw new AppError("Role not found", 404);
    }
    return this.roleRepository.delete(roleId);
  }

  async getRoleClaims(roleId: number) {
    const role = await this.roleRepository.findById(roleId);
    if (!role) {
      throw new AppError("Role not found", 404);
    }
    return this.roleRepository.getClaims(roleId);
  }

  // Claim operations
  async getAllClaims() {
    return this.claimRepository.findAll();
  }

  async getClaimById(claimId: number) {
    const claim = await this.claimRepository.findById(claimId);
    if (!claim) {
      throw new AppError("Claim not found", 404);
    }
    return claim;
  }

  async getClaimByCode(code: string) {
    const claim = await this.claimRepository.findByCode(code);
    if (!claim) {
      throw new AppError("Claim not found", 404);
    }
    return claim;
  }

  async createClaim(data: { code: string }) {
    // Check if claim with same code exists
    const existing = await this.claimRepository.findByCode(data.code);
    if (existing) {
      throw new AppError("Claim with this code already exists", 400);
    }
    return this.claimRepository.create(data);
  }

  async updateClaim(claimId: number, data: { code?: string }) {
    const claim = await this.claimRepository.findById(claimId);
    if (!claim) {
      throw new AppError("Claim not found", 404);
    }

    // Check if new code conflicts with existing claim
    if (data.code && data.code !== claim.code) {
      const existing = await this.claimRepository.findByCode(data.code);
      if (existing) {
        throw new AppError("Claim with this code already exists", 400);
      }
    }

    return this.claimRepository.update(claimId, data);
  }

  async deleteClaim(claimId: number) {
    const claim = await this.claimRepository.findById(claimId);
    if (!claim) {
      throw new AppError("Claim not found", 404);
    }
    return this.claimRepository.delete(claimId);
  }

  // Role-Claim operations
  async assignClaimToRole(roleId: number, claimId: number) {
    const role = await this.roleRepository.findById(roleId);
    if (!role) {
      throw new AppError("Role not found", 404);
    }

    const claim = await this.claimRepository.findById(claimId);
    if (!claim) {
      throw new AppError("Claim not found", 404);
    }

    const hasRoleClaim = await this.roleClaimRepository.hasRoleClaim(
      roleId,
      claimId
    );
    if (hasRoleClaim) {
      throw new AppError("Role already has this claim", 400);
    }

    return this.roleClaimRepository.assignClaimToRole(roleId, claimId);
  }

  async removeClaimFromRole(roleId: number, claimId: number) {
    const hasRoleClaim = await this.roleClaimRepository.hasRoleClaim(
      roleId,
      claimId
    );
    if (!hasRoleClaim) {
      throw new AppError("Role does not have this claim", 404);
    }

    return this.roleClaimRepository.removeClaimFromRole(roleId, claimId);
  }
}
