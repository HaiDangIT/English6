import type { Request, Response, NextFunction } from "express";
import { CourseService } from "../services/course.service.js";
import { asyncHandler } from "../utils/errorHandler.js";
import type { ApiResponse } from "../types/index.js";

export class CourseController {
  private courseService: CourseService;

  constructor() {
    this.courseService = new CourseService();
  }

  // ============================================
  // GRADE ENDPOINTS
  // ============================================
  getAllGrades = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const grades = await this.courseService.getAllGrades();

      const response: ApiResponse = {
        success: true,
        data: grades,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getGradeById = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const gradeId = parseInt(req.params.gradeId!);

      const grade = await this.courseService.getGradeById(gradeId);

      const response: ApiResponse = {
        success: true,
        data: grade,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  createGrade = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const grade = await this.courseService.createGrade(req.body);

      const response: ApiResponse = {
        success: true,
        data: grade,
        message: "Grade created successfully",
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    }
  );

  updateGrade = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const gradeId = parseInt(req.params.gradeId!);

      const grade = await this.courseService.updateGrade(gradeId, req.body);

      const response: ApiResponse = {
        success: true,
        data: grade,
        message: "Grade updated successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  deleteGrade = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const gradeId = parseInt(req.params.gradeId!);

      await this.courseService.deleteGrade(gradeId);

      const response: ApiResponse = {
        success: true,
        message: "Grade deleted successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getBooksByGrade = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const gradeId = parseInt(req.params.gradeId!);

      const books = await this.courseService.getBooksByGrade(gradeId);

      const response: ApiResponse = {
        success: true,
        data: books,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  // ============================================
  // BOOK ENDPOINTS
  // ============================================
  getAllBooks = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const books = await this.courseService.getAllBooks();

      const response: ApiResponse = {
        success: true,
        data: books,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getBookById = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const bookId = parseInt(req.params.bookId!);

      const book = await this.courseService.getBookById(bookId);

      const response: ApiResponse = {
        success: true,
        data: book,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  createBook = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const book = await this.courseService.createBook(req.body);

      const response: ApiResponse = {
        success: true,
        data: book,
        message: "Book created successfully",
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    }
  );

  updateBook = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const bookId = parseInt(req.params.bookId!);

      const book = await this.courseService.updateBook(bookId, req.body);

      const response: ApiResponse = {
        success: true,
        data: book,
        message: "Book updated successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  deleteBook = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const bookId = parseInt(req.params.bookId!);

      await this.courseService.deleteBook(bookId);

      const response: ApiResponse = {
        success: true,
        message: "Book deleted successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getUnitsByBook = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const bookId = parseInt(req.params.bookId!);

      const units = await this.courseService.getUnitsByBook(bookId);

      const response: ApiResponse = {
        success: true,
        data: units,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  // ============================================
  // UNIT ENDPOINTS
  // ============================================
  getAllUnits = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const units = await this.courseService.getAllUnits();

      const response: ApiResponse = {
        success: true,
        data: units,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getUnitById = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const unitId = parseInt(req.params.unitId!);

      const unit = await this.courseService.getUnitById(unitId);

      const response: ApiResponse = {
        success: true,
        data: unit,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  createUnit = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const unit = await this.courseService.createUnit(req.body);

      const response: ApiResponse = {
        success: true,
        data: unit,
        message: "Unit created successfully",
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    }
  );

  updateUnit = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const unitId = parseInt(req.params.unitId!);

      const unit = await this.courseService.updateUnit(unitId, req.body);

      const response: ApiResponse = {
        success: true,
        data: unit,
        message: "Unit updated successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  deleteUnit = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const unitId = parseInt(req.params.unitId!);

      await this.courseService.deleteUnit(unitId);

      const response: ApiResponse = {
        success: true,
        message: "Unit deleted successfully",
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );

  getLessonsByUnit = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const unitId = parseInt(req.params.unitId!);

      const lessons = await this.courseService.getLessonsByUnit(unitId);

      const response: ApiResponse = {
        success: true,
        data: lessons,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    }
  );
}
