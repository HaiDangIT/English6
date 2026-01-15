import { PrismaClient } from "@prisma/client";
import { prisma } from "../config/database.js";

/**
 * BaseRepository - Generic repository with common CRUD operations
 * @template T - The model type
 * @template TCreateInput - The create input type
 * @template TUpdateInput - The update input type
 * @template TWhereInput - The where clause type
 * @template TWhereUniqueInput - The unique where clause type
 */
export abstract class BaseRepository<
  T,
  TCreateInput = any,
  TUpdateInput = any,
  TWhereInput = any,
  TWhereUniqueInput = any
> {
  protected prisma: PrismaClient;
  protected modelName: string;

  constructor(modelName: string) {
    this.prisma = prisma;
    this.modelName = modelName;
  }

  /**
   * Get the Prisma model delegate
   */
  protected get model(): any {
    return (this.prisma as any)[this.modelName];
  }

  /**
   * Find a single record by unique identifier
   */
  async findUnique(where: TWhereUniqueInput, include?: any): Promise<T | null> {
    return this.model.findUnique({
      where,
      include,
    });
  }

  /**
   * Find a single record by criteria
   */
  async findFirst(where: TWhereInput, include?: any): Promise<T | null> {
    return this.model.findFirst({
      where,
      include,
    });
  }

  /**
   * Find multiple records
   */
  async findMany(
    where?: TWhereInput,
    options?: {
      include?: any;
      orderBy?: any;
      skip?: number;
      take?: number;
    }
  ): Promise<T[]> {
    return this.model.findMany({
      where,
      ...options,
    });
  }

  /**
   * Create a new record
   */
  async create(data: TCreateInput, include?: any): Promise<T> {
    return this.model.create({
      data,
      include,
    });
  }

  /**
   * Update a record
   */
  async update(
    where: TWhereUniqueInput,
    data: TUpdateInput,
    include?: any
  ): Promise<T> {
    return this.model.update({
      where,
      data,
      include,
    });
  }

  /**
   * Delete a record
   */
  async delete(where: TWhereUniqueInput): Promise<T> {
    return this.model.delete({
      where,
    });
  }

  /**
   * Count records
   */
  async count(where?: TWhereInput): Promise<number> {
    return this.model.count({
      where,
    });
  }

  /**
   * Check if a record exists
   */
  async exists(where: TWhereInput): Promise<boolean> {
    const count = await this.count(where);
    return count > 0;
  }

  /**
   * Upsert a record (update if exists, create if not)
   */
  async upsert(
    where: TWhereUniqueInput,
    create: TCreateInput,
    update: TUpdateInput,
    include?: any
  ): Promise<T> {
    return this.model.upsert({
      where,
      create,
      update,
      include,
    });
  }

  /**
   * Delete multiple records
   */
  async deleteMany(where: TWhereInput): Promise<{ count: number }> {
    return this.model.deleteMany({
      where,
    });
  }

  /**
   * Update multiple records
   */
  async updateMany(
    where: TWhereInput,
    data: TUpdateInput
  ): Promise<{ count: number }> {
    return this.model.updateMany({
      where,
      data,
    });
  }

  /**
   * Find all records (no pagination)
   */
  async findAll(include?: any): Promise<T[]> {
    return this.model.findMany({
      include,
    });
  }

  /**
   * Find with pagination
   */
  async findWithPagination(
    page: number = 1,
    pageSize: number = 10,
    where?: TWhereInput,
    options?: {
      include?: any;
      orderBy?: any;
    }
  ): Promise<{
    data: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * pageSize;
    const [data, total] = await Promise.all([
      this.findMany(where, {
        ...options,
        skip,
        take: pageSize,
      }),
      this.count(where),
    ]);

    return {
      data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }
}
