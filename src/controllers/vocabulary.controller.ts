import type { Request, Response } from "express";
import { VocabularyService } from "../services/vocabulary.service.js";
import { asyncHandler } from "../utils/errorHandler.js";

export class VocabularyController {
  private vocabularyService: VocabularyService;

  constructor() {
    this.vocabularyService = new VocabularyService();
  }

  /**
   * @swagger
   * /api/vocabularies:
   *   post:
   *     summary: Tạo từ vựng mới
   *     tags: [Vocabularies]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - word
   *               - meaning
   *             properties:
   *               word:
   *                 type: string
   *                 example: "apple"
   *               phonetic:
   *                 type: string
   *                 example: "/ˈæp.əl/"
   *               partOfSpeech:
   *                 type: string
   *                 enum: [noun, verb, adjective, adverb, pronoun, preposition, conjunction, interjection, article]
   *                 example: "noun"
   *               meaning:
   *                 type: string
   *                 example: "quả táo"
   *               englishDef:
   *                 type: string
   *                 example: "A round fruit with red, green, or yellow skin"
   *               example:
   *                 type: string
   *                 example: "I eat an apple every day."
   *               imageUrl:
   *                 type: string
   *                 example: "https://example.com/apple.jpg"
   *               audioUrl:
   *                 type: string
   *                 example: "https://example.com/apple.mp3"
   *               level:
   *                 type: string
   *                 enum: [A1, A2, B1, B2, C1, C2]
   *                 example: "A1"
   *               lessonId:
   *                 type: integer
   *                 example: 1
   *               unitId:
   *                 type: integer
   *                 example: 1
   *     responses:
   *       201:
   *         description: Tạo từ vựng thành công
   *       400:
   *         description: Dữ liệu không hợp lệ
   *       401:
   *         description: Chưa xác thực
   */
  createVocabulary = asyncHandler(async (req: Request, res: Response) => {
    const vocabulary = await this.vocabularyService.createVocabulary(req.body);
    res.status(201).json({
      success: true,
      message: "Vocabulary created successfully",
      data: vocabulary,
    });
  });

  /**
   * @swagger
   * /api/vocabularies:
   *   get:
   *     summary: Lấy danh sách từ vựng
   *     tags: [Vocabularies]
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
   *           default: 50
   *       - in: query
   *         name: lessonId
   *         schema:
   *           type: integer
   *       - in: query
   *         name: unitId
   *         schema:
   *           type: integer
   *       - in: query
   *         name: level
   *         schema:
   *           type: string
   *           enum: [A1, A2, B1, B2, C1, C2]
   *       - in: query
   *         name: partOfSpeech
   *         schema:
   *           type: string
   *       - in: query
   *         name: search
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Lấy danh sách từ vựng thành công
   */
  getVocabularies = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.vocabularyService.getVocabularies(
      req.query as any
    );
    res.json({
      success: true,
      message: "Vocabularies retrieved successfully",
      ...result,
    });
  });

  /**
   * @swagger
   * /api/vocabularies/{vocabularyId}:
   *   get:
   *     summary: Lấy từ vựng theo ID
   *     tags: [Vocabularies]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: vocabularyId
   *         required: true
   *         schema:
   *           type: integer
   *     responses:
   *       200:
   *         description: Lấy từ vựng thành công
   *       404:
   *         description: Không tìm thấy từ vựng
   */
  getVocabularyById = asyncHandler(async (req: Request, res: Response) => {
    const vocabularyId = parseInt(req.params.vocabularyId!);
    const vocabulary = await this.vocabularyService.getVocabularyById(
      vocabularyId
    );
    res.json({
      success: true,
      message: "Vocabulary retrieved successfully",
      data: vocabulary,
    });
  });

  /**
   * @swagger
   * /api/vocabularies/lesson/{lessonId}:
   *   get:
   *     summary: Lấy từ vựng theo lesson
   *     tags: [Vocabularies]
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
   *         description: Lấy danh sách từ vựng thành công
   */
  getVocabulariesByLesson = asyncHandler(
    async (req: Request, res: Response) => {
      const lessonId = parseInt(req.params.lessonId!);
      const vocabularies = await this.vocabularyService.getVocabulariesByLesson(
        lessonId
      );
      res.json({
        success: true,
        message: "Vocabularies retrieved successfully",
        data: vocabularies,
        total: vocabularies.length,
      });
    }
  );

  /**
   * @swagger
   * /api/vocabularies/level/{level}:
   *   get:
   *     summary: Lấy từ vựng theo level
   *     tags: [Vocabularies]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: level
   *         required: true
   *         schema:
   *           type: string
   *           enum: [A1, A2, B1, B2, C1, C2]
   *     responses:
   *       200:
   *         description: Lấy danh sách từ vựng thành công
   */
  getVocabulariesByLevel = asyncHandler(async (req: Request, res: Response) => {
    const { level } = req.params;
    const vocabularies = await this.vocabularyService.getVocabulariesByLevel(
      level!
    );
    res.json({
      success: true,
      message: "Vocabularies retrieved successfully",
      data: vocabularies,
      total: vocabularies.length,
    });
  });

  /**
   * @swagger
   * /api/vocabularies/search:
   *   get:
   *     summary: Tìm kiếm từ vựng
   *     tags: [Vocabularies]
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
   *           default: 50
   *     responses:
   *       200:
   *         description: Tìm kiếm thành công
   */
  searchVocabularies = asyncHandler(async (req: Request, res: Response) => {
    const { keyword, page, pageSize } = req.query as any;
    const result = await this.vocabularyService.searchVocabularies(keyword, {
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
   * /api/vocabularies/{vocabularyId}:
   *   put:
   *     summary: Cập nhật từ vựng
   *     tags: [Vocabularies]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: vocabularyId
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
   *               word:
   *                 type: string
   *               phonetic:
   *                 type: string
   *               partOfSpeech:
   *                 type: string
   *               meaning:
   *                 type: string
   *               englishDef:
   *                 type: string
   *               example:
   *                 type: string
   *               imageUrl:
   *                 type: string
   *               audioUrl:
   *                 type: string
   *               level:
   *                 type: string
   *               lessonId:
   *                 type: integer
   *               unitId:
   *                 type: integer
   *     responses:
   *       200:
   *         description: Cập nhật từ vựng thành công
   *       404:
   *         description: Không tìm thấy từ vựng
   */
  updateVocabulary = asyncHandler(async (req: Request, res: Response) => {
    const vocabularyId = parseInt(req.params.vocabularyId!);
    const vocabulary = await this.vocabularyService.updateVocabulary(
      vocabularyId,
      req.body
    );
    res.json({
      success: true,
      message: "Vocabulary updated successfully",
      data: vocabulary,
    });
  });

  /**
   * @swagger
   * /api/vocabularies/{vocabularyId}:
   *   delete:
   *     summary: Xóa từ vựng
   *     tags: [Vocabularies]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: vocabularyId
   *         required: true
   *         schema:
   *           type: integer
   *     responses:
   *       200:
   *         description: Xóa từ vựng thành công
   *       404:
   *         description: Không tìm thấy từ vựng
   */
  deleteVocabulary = asyncHandler(async (req: Request, res: Response) => {
    const vocabularyId = parseInt(req.params.vocabularyId!);
    await this.vocabularyService.deleteVocabulary(vocabularyId);
    res.json({
      success: true,
      message: "Vocabulary deleted successfully",
    });
  });

  /**
   * @swagger
   * /api/vocabularies/batch/delete:
   *   post:
   *     summary: Xóa nhiều từ vựng
   *     tags: [Vocabularies]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - vocabularyIds
   *             properties:
   *               vocabularyIds:
   *                 type: array
   *                 items:
   *                   type: integer
   *     responses:
   *       200:
   *         description: Xóa nhiều từ vựng thành công
   */
  deleteVocabularies = asyncHandler(async (req: Request, res: Response) => {
    const { vocabularyIds } = req.body;
    const result = await this.vocabularyService.deleteVocabularies(
      vocabularyIds
    );
    res.json({
      success: true,
      message: "Vocabularies deleted successfully",
      data: { deletedCount: result.count },
    });
  });

  /**
   * @swagger
   * /api/vocabularies/statistics:
   *   get:
   *     summary: Lấy thống kê từ vựng
   *     tags: [Vocabularies]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lấy thống kê thành công
   */
  getStatistics = asyncHandler(async (req: Request, res: Response) => {
    const stats = await this.vocabularyService.getStatistics();
    res.json({
      success: true,
      message: "Statistics retrieved successfully",
      data: stats,
    });
  });
}
