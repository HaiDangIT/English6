import { prisma } from "../config/database.js";
import { Prisma } from "@prisma/client";

export class RoleRepository {
  async findAll() {
    return prisma.role.findMany({
      include: {
        roleClaims: {
          include: {
            claim: true,
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });
  }

  async findById(roleId: number) {
    return prisma.role.findUnique({
      where: { roleId },
      include: {
        roleClaims: {
          include: {
            claim: true,
          },
        },
        userRoles: {
          include: {
            user: {
              select: {
                userId: true,
                fullName: true,
                email: true,
              },
            },
          },
        },
      },
    });
  }

  async findByName(name: string) {
    return prisma.role.findUnique({
      where: { name },
      include: {
        roleClaims: {
          include: {
            claim: true,
          },
        },
      },
    });
  }

  async create(data: Prisma.RoleCreateInput) {
    return prisma.role.create({
      data,
      include: {
        roleClaims: {
          include: {
            claim: true,
          },
        },
      },
    });
  }

  async update(roleId: number, data: Prisma.RoleUpdateInput) {
    return prisma.role.update({
      where: { roleId },
      data,
      include: {
        roleClaims: {
          include: {
            claim: true,
          },
        },
      },
    });
  }

  async delete(roleId: number) {
    return prisma.role.delete({
      where: { roleId },
    });
  }

  async getClaims(roleId: number) {
    const roleClaims = await prisma.roleClaim.findMany({
      where: { roleId },
      include: {
        claim: true,
      },
    });
    return roleClaims.map((rc) => rc.claim);
  }
}

export class ClaimRepository {
  async findAll() {
    return prisma.claim.findMany({
      orderBy: {
        code: "asc",
      },
    });
  }

  async findById(claimId: number) {
    return prisma.claim.findUnique({
      where: { claimId },
      include: {
        roleClaims: {
          include: {
            role: true,
          },
        },
      },
    });
  }

  async findByCode(code: string) {
    return prisma.claim.findUnique({
      where: { code },
    });
  }

  async create(data: Prisma.ClaimCreateInput) {
    return prisma.claim.create({
      data,
    });
  }

  async update(claimId: number, data: Prisma.ClaimUpdateInput) {
    return prisma.claim.update({
      where: { claimId },
      data,
    });
  }

  async delete(claimId: number) {
    return prisma.claim.delete({
      where: { claimId },
    });
  }
}

export class RoleClaimRepository {
  async assignClaimToRole(roleId: number, claimId: number) {
    return prisma.roleClaim.create({
      data: {
        roleId,
        claimId,
      },
      include: {
        role: true,
        claim: true,
      },
    });
  }

  async removeClaimFromRole(roleId: number, claimId: number) {
    return prisma.roleClaim.delete({
      where: {
        roleId_claimId: {
          roleId,
          claimId,
        },
      },
    });
  }

  async findByRole(roleId: number) {
    return prisma.roleClaim.findMany({
      where: { roleId },
      include: {
        claim: true,
      },
    });
  }

  async hasRoleClaim(roleId: number, claimId: number) {
    const roleClaim = await prisma.roleClaim.findUnique({
      where: {
        roleId_claimId: {
          roleId,
          claimId,
        },
      },
    });
    return roleClaim !== null;
  }
}
