import { Router } from "express";
import authRoutes from "./auth.routes.js";
import courseRoutes from "./course.routes.js";
import lessonRoutes from "./lesson.routes.js";
import questionRoutes from "./question.routes.js";
import progressRoutes from "./progress.routes.js";
import achievementRoutes from "./achievement.routes.js";
import srsRoutes from "./srs.routes.js";
import roleRoutes from "./role.routes.js";
import listeningRoutes from "./listening.routes.js";
import vocabularyRoutes from "./vocabulary.routes.js";
import readingRoutes from "./reading.routes.js";
import categoryRoutes from "./category.routes.js";
import grammarRoutes from "./grammar.routes.js";
import speakingRoutes from "./speaking.routes.js";
import writingRoutes from "./writing.routes.js";
import uploadRoutes from "./upload.routes.js";
import gamificationRoutes from "./gamification.routes.js";

/**
 * Main Router - Aggregates all API routes
 *
 * Route Structure:
 * - /api/auth/*          - Authentication & User Management
 * - /api/courses/*       - Course Structure (Grades, Books, Units)
 * - /api/lessons/*       - Lesson Management
 * - /api/questions/*     - Questions & Submissions
 * - /api/progress/*      - Progress Tracking
 * - /api/achievements/*  - Achievement Management
 * - /api/srs/*           - Spaced Repetition System
 * - /api/roles/*         - Role & Claim Management
 * - /api/listening/*     - Listening Content Management
 * - /api/vocabularies/*  - Vocabulary Management
 * - /api/readings/*      - Reading Content Management
 */
const mainRouter = Router();

// ============================================
// API INFORMATION
// ============================================

/**
 * @swagger
 * /api:
 *   get:
 *     tags:
 *       - Health
 *     summary: API Information
 *     description: Get API version and available endpoints
 *     responses:
 *       200:
 *         description: API information
 */
mainRouter.get("/", (req, res) => {
  res.json({
    name: "English Learning Platform API",
    version: "1.0.0",
    description:
      "API for English Learning Platform - Grade 6 based on Vietnamese textbooks",
    documentation: "/api-docs",
    endpoints: {
      auth: "/api/auth",
      courses: "/api/courses",
      lessons: "/api/lessons",
      questions: "/api/questions",
      progress: "/api/progress",
      achievements: "/api/achievements",
      gamification: "/api/gamification",
      srs: "/api/srs",
      roles: "/api/roles",
      listening: "/api/listening",
      vocabularies: "/api/vocabularies",
      readings: "/api/readings",
      categories: "/api/categories",
    },
    features: [
      "JWT Authentication",
      "Role-Based Access Control (RBAC)",
      "Claims-Based Authorization",
      "Automatic Question Grading",
      "Progress Tracking",
      "Listening Support",
      "Achievement System",
      "Spaced Repetition System (SRS)",
      "Gamification (XP, Levels, Streaks)",
      "Vocabulary Management",
      "Reading Content Management",
      "Category Management",
    ],
    totalEndpoints: 98,
  });
});

// ============================================
// ROUTE MODULES
// ============================================

// Authentication & User Management
mainRouter.use("/auth", authRoutes);

// Course Structure (Grades, Books, Units)
mainRouter.use("/courses", courseRoutes);

// Lesson Management
mainRouter.use("/lessons", lessonRoutes);

// Questions & Submissions
mainRouter.use("/questions", questionRoutes);

// Progress Tracking
mainRouter.use("/progress", progressRoutes);

// Achievement Management
mainRouter.use("/achievements", achievementRoutes);

// Spaced Repetition System
mainRouter.use("/srs", srsRoutes);

// Role & Claim Management
mainRouter.use("/roles", roleRoutes);

// Listening Content Management
mainRouter.use("/listening", listeningRoutes);

// Vocabulary Management
mainRouter.use("/vocabularies", vocabularyRoutes);

// Reading Content Management
mainRouter.use("/readings", readingRoutes);

// Grammar Content Management
mainRouter.use("/grammar", grammarRoutes);

// Speaking Content Management
mainRouter.use("/speaking", speakingRoutes);

// Writing Content Management
mainRouter.use("/writing", writingRoutes);

// Category Management
mainRouter.use("/categories", categoryRoutes);

// File Upload Management
mainRouter.use("/upload", uploadRoutes);

// Gamification (XP, Levels, Streaks, Achievements, Leaderboard)
mainRouter.use("/gamification", gamificationRoutes);

// ============================================
// EXPORT
// ============================================

export default mainRouter;
