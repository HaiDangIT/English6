import type { Request, Response } from "express";
import { ReadingService } from "../services/reading.service.js";
import { asyncHandler } from "../utils/errorHandler.js";

export class ReadingController {
  private readingService: ReadingService;

  constructor() {
    this.readingService = new ReadingService();
  }

  /**
   * @swagger
   * /api/readings:
   *   post:
   *     summary: Tạo bài đọc mới
   *     tags: [Readings]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - lessonId
   *               - title
   *               - content
   *             properties:
   *               lessonId:
   *                 type: integer
   *                 example: 1
   *               title:
   *                 type: string
   *                 example: "My Family"
   *               content:
   *                 type: string
   *                 example: "I have a small family. There are four people..."
   *               imageUrl:
   *                 type: string
   *                 example: "https://example.com/family.jpg"
   *               topic:
   *                 type: string
   *                 example: "Family"
   *               difficulty:
   *                 type: string
   *                 enum: [easy, medium, hard]
   *                 example: "easy"
   *               wordCount:
   *                 type: integer
   *                 example: 150
   *               estimatedTime:
   *                 type: integer
   *                 example: 5
   *     responses:
   *       201:
   *         description: Tạo bài đọc thành công
   *       400:
   *         description: Dữ liệu không hợp lệ
   *       401:
   *         description: Chưa xác thực
   */
  createReading = asyncHandler(async (req: Request, res: Response) => {
    const reading = await this.readingService.createReading(req.body);
    res.status(201).json({
      success: true,
      message: "Reading content created successfully",
      data: reading,
    });
  });

  /**
   * @swagger
   * /api/readings:
   *   get:
   *     summary: Lấy danh sách bài đọc
   *     tags: [Readings]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           default: 1
   *       - in: query
   *         name: pageSize
   *         schema:
   *           type: integer
   *           default: 20
   *       - in: query
   *         name: lessonId
   *         schema:
   *           type: integer
   *       - in: query
   *         name: difficulty
   *         schema:
   *           type: string
   *           enum: [easy, medium, hard]
   *       - in: query
   *         name: topic
   *         schema:
   *           type: string
   *       - in: query
   *         name: search
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Lấy danh sách bài đọc thành công
   */
  getReadings = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.readingService.getReadings(req.query as any);
    res.json({
      success: true,
      message: "Reading contents retrieved successfully",
      ...result,
    });
  });

  /**
   * @swagger
   * /api/readings/{readingId}:
   *   get:
   *     summary: Lấy bài đọc theo ID
   *     tags: [Readings]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: readingId
   *         required: true
   *         schema:
   *           type: integer
   *     responses:
   *       200:
   *         description: Lấy bài đọc thành công
   *       404:
   *         description: Không tìm thấy bài đọc
   */
  getReadingById = asyncHandler(async (req: Request, res: Response) => {
    const readingId = parseInt(req.params.readingId!);
    const reading = await this.readingService.getReadingById(readingId);
    res.json({
      success: true,
      message: "Reading content retrieved successfully",
      data: reading,
    });
  });

  /**
   * @swagger
   * /api/readings/lesson/{lessonId}:
   *   get:
   *     summary: Lấy bài đọc theo lesson
   *     tags: [Readings]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: lessonId
   *         required: true
   *         schema:
   *           type: integer
   *     responses:
   *       200:
   *         description: Lấy danh sách bài đọc thành công
   */
  getReadingsByLesson = asyncHandler(async (req: Request, res: Response) => {
    const lessonId = parseInt(req.params.lessonId!);
    const readings = await this.readingService.getReadingsByLesson(lessonId);
    res.json({
      success: true,
      message: "Reading contents retrieved successfully",
      data: readings,
      total: readings.length,
    });
  });

  /**
   * @swagger
   * /api/readings/difficulty/{difficulty}:
   *   get:
   *     summary: Lấy bài đọc theo độ khó
   *     tags: [Readings]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: difficulty
   *         required: true
   *         schema:
   *           type: string
   *           enum: [easy, medium, hard]
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           default: 1
   *       - in: query
   *         name: pageSize
   *         schema:
   *           type: integer
   *           default: 20
   *     responses:
   *       200:
   *         description: Lấy danh sách bài đọc thành công
   */
  getReadingsByDifficulty = asyncHandler(
    async (req: Request, res: Response) => {
      const { difficulty } = req.params;
      const { page, pageSize } = req.query as any;
      const result = await this.readingService.getReadingsByDifficulty(
        difficulty!,
        { page, pageSize }
      );
      res.json({
        success: true,
        message: "Reading contents retrieved successfully",
        ...result,
      });
    }
  );

  /**
   * @swagger
   * /api/readings/topic/{topic}:
   *   get:
   *     summary: Lấy bài đọc theo chủ đề
   *     tags: [Readings]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: topic
   *         required: true
   *         schema:
   *           type: string
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           default: 1
   *       - in: query
   *         name: pageSize
   *         schema:
   *           type: integer
   *           default: 20
   *     responses:
   *       200:
   *         description: Lấy danh sách bài đọc thành công
   */
  getReadingsByTopic = asyncHandler(async (req: Request, res: Response) => {
    const { topic } = req.params;
    const { page, pageSize } = req.query as any;
    const result = await this.readingService.getReadingsByTopic(topic!, {
      page,
      pageSize,
    });
    res.json({
      success: true,
      message: "Reading contents retrieved successfully",
      ...result,
    });
  });

  /**
   * @swagger
   * /api/readings/search:
   *   get:
   *     summary: Tìm kiếm bài đọc
   *     tags: [Readings]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: keyword
   *         required: true
   *         schema:
   *           type: string
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           default: 1
   *       - in: query
   *         name: pageSize
   *         schema:
   *           type: integer
   *           default: 20
   *     responses:
   *       200:
   *         description: Tìm kiếm thành công
   */
  searchReadings = asyncHandler(async (req: Request, res: Response) => {
    const { keyword, page, pageSize } = req.query as any;
    const result = await this.readingService.searchReadings(keyword, {
      page,
      pageSize,
    });
    res.json({
      success: true,
      message: "Search completed successfully",
      ...result,
    });
  });

  /**
   * @swagger
   * /api/readings/{readingId}:
   *   put:
   *     summary: Cập nhật bài đọc
   *     tags: [Readings]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: readingId
   *         required: true
   *         schema:
   *           type: integer
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               lessonId:
   *                 type: integer
   *               title:
   *                 type: string
   *               content:
   *                 type: string
   *               imageUrl:
   *                 type: string
   *               topic:
   *                 type: string
   *               difficulty:
   *                 type: string
   *                 enum: [easy, medium, hard]
   *               wordCount:
   *                 type: integer
   *               estimatedTime:
   *                 type: integer
   *     responses:
   *       200:
   *         description: Cập nhật bài đọc thành công
   *       404:
   *         description: Không tìm thấy bài đọc
   */
  updateReading = asyncHandler(async (req: Request, res: Response) => {
    const readingId = parseInt(req.params.readingId!);
    const reading = await this.readingService.updateReading(
      readingId,
      req.body
    );
    res.json({
      success: true,
      message: "Reading content updated successfully",
      data: reading,
    });
  });

  /**
   * @swagger
   * /api/readings/{readingId}:
   *   delete:
   *     summary: Xóa bài đọc
   *     tags: [Readings]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: readingId
   *         required: true
   *         schema:
   *           type: integer
   *     responses:
   *       200:
   *         description: Xóa bài đọc thành công
   *       404:
   *         description: Không tìm thấy bài đọc
   */
  deleteReading = asyncHandler(async (req: Request, res: Response) => {
    const readingId = parseInt(req.params.readingId!);
    await this.readingService.deleteReading(readingId);
    res.json({
      success: true,
      message: "Reading content deleted successfully",
    });
  });

  /**
   * @swagger
   * /api/readings/batch/delete:
   *   post:
   *     summary: Xóa nhiều bài đọc
   *     tags: [Readings]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - readingIds
   *             properties:
   *               readingIds:
   *                 type: array
   *                 items:
   *                   type: integer
   *     responses:
   *       200:
   *         description: Xóa nhiều bài đọc thành công
   */
  deleteReadings = asyncHandler(async (req: Request, res: Response) => {
    const { readingIds } = req.body;
    const result = await this.readingService.deleteReadings(readingIds);
    res.json({
      success: true,
      message: "Reading contents deleted successfully",
      data: { deletedCount: result.count },
    });
  });

  /**
   * @swagger
   * /api/readings/statistics:
   *   get:
   *     summary: Lấy thống kê bài đọc
   *     tags: [Readings]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lấy thống kê thành công
   */
  getStatistics = asyncHandler(async (req: Request, res: Response) => {
    const stats = await this.readingService.getStatistics();
    res.json({
      success: true,
      message: "Statistics retrieved successfully",
      data: stats,
    });
  });
}
