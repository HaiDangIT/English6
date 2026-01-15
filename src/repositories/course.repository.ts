import { prisma } from "../config/database.js";
import { Prisma } from "@prisma/client";

export class GradeRepository {
  async findAll() {
    return prisma.grade.findMany({
      include: {
        books: true,
      },
      orderBy: {
        gradeId: "asc",
      },
    });
  }

  async findById(gradeId: number) {
    return prisma.grade.findUnique({
      where: { gradeId },
      include: {
        books: {
          include: {
            units: true,
          },
        },
      },
    });
  }

  async create(data: Prisma.GradeCreateInput) {
    return prisma.grade.create({
      data,
      include: {
        books: true,
      },
    });
  }

  async update(gradeId: number, data: Prisma.GradeUpdateInput) {
    return prisma.grade.update({
      where: { gradeId },
      data,
      include: {
        books: true,
      },
    });
  }

  async delete(gradeId: number) {
    return prisma.grade.delete({
      where: { gradeId },
    });
  }

  async getBooks(gradeId: number) {
    return prisma.book.findMany({
      where: { gradeId },
      include: {
        units: {
          include: {
            lessons: true,
          },
        },
      },
    });
  }
}

export class BookRepository {
  async findAll() {
    return prisma.book.findMany({
      include: {
        grade: true,
        units: true,
      },
      orderBy: {
        bookId: "asc",
      },
    });
  }

  async findById(bookId: number) {
    return prisma.book.findUnique({
      where: { bookId },
      include: {
        grade: true,
        units: {
          include: {
            lessons: true,
          },
          orderBy: {
            orderNumber: "asc",
          },
        },
      },
    });
  }

  async create(data: Prisma.BookCreateInput) {
    return prisma.book.create({
      data,
      include: {
        grade: true,
        units: true,
      },
    });
  }

  async update(bookId: number, data: Prisma.BookUpdateInput) {
    return prisma.book.update({
      where: { bookId },
      data,
      include: {
        grade: true,
        units: true,
      },
    });
  }

  async delete(bookId: number) {
    return prisma.book.delete({
      where: { bookId },
    });
  }

  async getUnits(bookId: number) {
    return prisma.unit.findMany({
      where: { bookId },
      include: {
        lessons: {
          orderBy: {
            orderNumber: "asc",
          },
        },
      },
      orderBy: {
        orderNumber: "asc",
      },
    });
  }
}

export class UnitRepository {
  async findAll() {
    return prisma.unit.findMany({
      include: {
        book: {
          include: {
            grade: true,
          },
        },
        lessons: true,
      },
      orderBy: [{ book: { bookId: "asc" } }, { orderNumber: "asc" }],
    });
  }

  async findById(unitId: number) {
    return prisma.unit.findUnique({
      where: { unitId },
      include: {
        book: {
          include: {
            grade: true,
          },
        },
        lessons: {
          orderBy: {
            orderNumber: "asc",
          },
        },
      },
    });
  }

  async create(data: Prisma.UnitCreateInput) {
    return prisma.unit.create({
      data,
      include: {
        book: {
          include: {
            grade: true,
          },
        },
        lessons: true,
      },
    });
  }

  async update(unitId: number, data: Prisma.UnitUpdateInput) {
    return prisma.unit.update({
      where: { unitId },
      data,
      include: {
        book: {
          include: {
            grade: true,
          },
        },
        lessons: true,
      },
    });
  }

  async delete(unitId: number) {
    return prisma.unit.delete({
      where: { unitId },
    });
  }

  async getLessons(unitId: number) {
    return prisma.lesson.findMany({
      where: { unitId },
      include: {
        listeningContent: true,
        questions: true,
      },
      orderBy: {
        orderNumber: "asc",
      },
    });
  }
}
