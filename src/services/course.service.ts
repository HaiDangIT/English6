import {
  GradeRepository,
  BookRepository,
  UnitRepository,
} from "../repositories/course.repository.js";
import { AppError } from "../utils/errors.js";

export class CourseService {
  private gradeRepository: GradeRepository;
  private bookRepository: BookRepository;
  private unitRepository: UnitRepository;

  constructor() {
    this.gradeRepository = new GradeRepository();
    this.bookRepository = new BookRepository();
    this.unitRepository = new UnitRepository();
  }

  // ============================================
  // GRADE METHODS
  // ============================================
  async getAllGrades() {
    return this.gradeRepository.findAll();
  }

  async getGradeById(gradeId: number) {
    const grade = await this.gradeRepository.findById(gradeId);
    if (!grade) {
      throw new AppError("Grade not found", 404);
    }
    return grade;
  }

  async createGrade(data: { gradeId: number; name: string }) {
    const existing = await this.gradeRepository.findById(data.gradeId);
    if (existing) {
      throw new AppError("Grade with this ID already exists", 400);
    }
    return this.gradeRepository.create(data);
  }

  async updateGrade(gradeId: number, data: { name?: string }) {
    const grade = await this.gradeRepository.findById(gradeId);
    if (!grade) {
      throw new AppError("Grade not found", 404);
    }
    return this.gradeRepository.update(gradeId, data);
  }

  async deleteGrade(gradeId: number) {
    const grade = await this.gradeRepository.findById(gradeId);
    if (!grade) {
      throw new AppError("Grade not found", 404);
    }
    return this.gradeRepository.delete(gradeId);
  }

  async getBooksByGrade(gradeId: number) {
    const grade = await this.gradeRepository.findById(gradeId);
    if (!grade) {
      throw new AppError("Grade not found", 404);
    }
    return this.gradeRepository.getBooks(gradeId);
  }

  // ============================================
  // BOOK METHODS
  // ============================================
  async getAllBooks() {
    return this.bookRepository.findAll();
  }

  async getBookById(bookId: number) {
    const book = await this.bookRepository.findById(bookId);
    if (!book) {
      throw new AppError("Book not found", 404);
    }
    return book;
  }

  async createBook(data: { gradeId: number; name: string }) {
    const grade = await this.gradeRepository.findById(data.gradeId);
    if (!grade) {
      throw new AppError("Grade not found", 404);
    }
    return this.bookRepository.create({
      grade: { connect: { gradeId: data.gradeId } },
      name: data.name,
    });
  }

  async updateBook(bookId: number, data: { name?: string; gradeId?: number }) {
    const book = await this.bookRepository.findById(bookId);
    if (!book) {
      throw new AppError("Book not found", 404);
    }

    if (data.gradeId) {
      const grade = await this.gradeRepository.findById(data.gradeId);
      if (!grade) {
        throw new AppError("Grade not found", 404);
      }
    }

    return this.bookRepository.update(bookId, {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.gradeId && {
        grade: { connect: { gradeId: data.gradeId } },
      }),
    });
  }

  async deleteBook(bookId: number) {
    const book = await this.bookRepository.findById(bookId);
    if (!book) {
      throw new AppError("Book not found", 404);
    }
    return this.bookRepository.delete(bookId);
  }

  async getUnitsByBook(bookId: number) {
    const book = await this.bookRepository.findById(bookId);
    if (!book) {
      throw new AppError("Book not found", 404);
    }
    return this.bookRepository.getUnits(bookId);
  }

  // ============================================
  // UNIT METHODS
  // ============================================
  async getAllUnits() {
    return this.unitRepository.findAll();
  }

  async getUnitById(unitId: number) {
    const unit = await this.unitRepository.findById(unitId);
    if (!unit) {
      throw new AppError("Unit not found", 404);
    }
    return unit;
  }

  async createUnit(data: {
    bookId: number;
    title: string;
    orderNumber: number;
  }) {
    const book = await this.bookRepository.findById(data.bookId);
    if (!book) {
      throw new AppError("Book not found", 404);
    }
    return this.unitRepository.create({
      book: { connect: { bookId: data.bookId } },
      title: data.title,
      orderNumber: data.orderNumber,
    });
  }

  async updateUnit(
    unitId: number,
    data: { title?: string; orderNumber?: number; bookId?: number }
  ) {
    const unit = await this.unitRepository.findById(unitId);
    if (!unit) {
      throw new AppError("Unit not found", 404);
    }

    if (data.bookId) {
      const book = await this.bookRepository.findById(data.bookId);
      if (!book) {
        throw new AppError("Book not found", 404);
      }
    }

    return this.unitRepository.update(unitId, {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.orderNumber !== undefined && { orderNumber: data.orderNumber }),
      ...(data.bookId && {
        book: { connect: { bookId: data.bookId } },
      }),
    });
  }

  async deleteUnit(unitId: number) {
    const unit = await this.unitRepository.findById(unitId);
    if (!unit) {
      throw new AppError("Unit not found", 404);
    }
    return this.unitRepository.delete(unitId);
  }

  async getLessonsByUnit(unitId: number) {
    const unit = await this.unitRepository.findById(unitId);
    if (!unit) {
      throw new AppError("Unit not found", 404);
    }
    return this.unitRepository.getLessons(unitId);
  }
}
