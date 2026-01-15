import { prisma } from "../config/database.js";
import { Prisma } from "@prisma/client";

// Define the return type for user queries with nested relations
type UserWithRoles = Prisma.UserGetPayload<{
  include: {
    userRoles: {
      include: {
        role: {
          include: {
            roleClaims: {
              include: {
                claim: true;
              };
            };
          };
        };
      };
    };
  };
}>;

export class UserRepository {
  async findAll() {
    return prisma.user.findMany({
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                roleClaims: {
                  include: {
                    claim: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async findById(userId: string): Promise<UserWithRoles | null> {
    return prisma.user.findUnique({
      where: { userId },
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                roleClaims: {
                  include: {
                    claim: true,
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  async findByEmail(email: string): Promise<UserWithRoles | null> {
    return prisma.user.findUnique({
      where: { email },
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                roleClaims: {
                  include: {
                    claim: true,
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  async create(data: Prisma.UserCreateInput) {
    return prisma.user.create({
      data,
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });
  }

  async update(userId: string, data: Prisma.UserUpdateInput) {
    return prisma.user.update({
      where: { userId },
      data,
    });
  }

  async delete(userId: string) {
    return prisma.user.delete({
      where: { userId },
    });
  }

  async assignRole(userId: string, roleId: number) {
    return prisma.userRole.create({
      data: {
        userId,
        roleId,
      },
    });
  }

  async removeRole(userId: string, roleId: number) {
    return prisma.userRole.delete({
      where: {
        userId_roleId: {
          userId,
          roleId,
        },
      },
    });
  }

  async getUserRoles(userId: string) {
    return prisma.userRole.findMany({
      where: { userId },
      include: {
        role: true,
      },
    });
  }
}
