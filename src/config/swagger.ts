import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "English Learning Platform API",
      version: "1.0.0",
      description:
        "API documentation for English Learning Platform - Grade 6 based on Vietnamese textbooks",
      contact: {
        name: "API Support",
        email: "support@englishlearning.com",
      },
      license: {
        name: "MIT",
        url: "https://opensource.org/licenses/MIT",
      },
    },
    servers: [
      {
        url: "http://localhost:3000",
        description: "Development server",
      },
      {
        url: "https://api.englishlearning.com",
        description: "Production server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter your JWT token",
        },
      },
      schemas: {
        // Auth Schemas
        RegisterRequest: {
          type: "object",
          required: ["email", "password", "fullName"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "student@example.com",
            },
            password: {
              type: "string",
              minLength: 6,
              example: "password123",
            },
            fullName: {
              type: "string",
              example: "Nguyen Van A",
            },
          },
        },
        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "student@example.com",
            },
            password: {
              type: "string",
              example: "password123",
            },
          },
        },
        AuthResponse: {
          type: "object",
          properties: {
            token: {
              type: "string",
              example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
            },
            user: {
              $ref: "#/components/schemas/User",
            },
          },
        },
        User: {
          type: "object",
          properties: {
            userId: {
              type: "string",
              format: "uuid",
              example: "123e4567-e89b-12d3-a456-426614174000",
            },
            email: {
              type: "string",
              example: "student@example.com",
            },
            fullName: {
              type: "string",
              example: "Nguyen Van A",
            },
            roles: {
              type: "array",
              items: {
                type: "string",
              },
              example: ["STUDENT"],
            },
            claims: {
              type: "array",
              items: {
                type: "string",
              },
              example: ["DO_LESSON", "DO_LISTENING"],
            },
          },
        },
        // Course Schemas
        Grade: {
          type: "object",
          properties: {
            gradeId: {
              type: "integer",
              example: 6,
            },
            name: {
              type: "string",
              example: "Grade 6",
            },
            createdAt: {
              type: "string",
              format: "date-time",
            },
          },
        },
        Book: {
          type: "object",
          properties: {
            bookId: {
              type: "integer",
              example: 1,
            },
            gradeId: {
              type: "integer",
              example: 6,
            },
            name: {
              type: "string",
              example: "English 6 – Global Success",
            },
            createdAt: {
              type: "string",
              format: "date-time",
            },
          },
        },
        Unit: {
          type: "object",
          properties: {
            unitId: {
              type: "integer",
              example: 1,
            },
            bookId: {
              type: "integer",
              example: 1,
            },
            title: {
              type: "string",
              example: "My New School",
            },
            orderNumber: {
              type: "integer",
              example: 1,
            },
            createdAt: {
              type: "string",
              format: "date-time",
            },
          },
        },
        Lesson: {
          type: "object",
          properties: {
            lessonId: {
              type: "integer",
              example: 1,
            },
            unitId: {
              type: "integer",
              example: 1,
            },
            title: {
              type: "string",
              example: "A closer look 1",
            },
            lessonType: {
              type: "string",
              enum: [
                "reading",
                "listening",
                "speaking",
                "writing",
                "grammar",
                "vocabulary",
              ],
              example: "listening",
            },
            orderNumber: {
              type: "integer",
              example: 1,
            },
            createdAt: {
              type: "string",
              format: "date-time",
            },
          },
        },
        Question: {
          type: "object",
          properties: {
            questionId: {
              type: "integer",
              example: 1,
            },
            lessonId: {
              type: "integer",
              example: 1,
            },
            questionType: {
              type: "string",
              enum: [
                "mcq",
                "fill_blank",
                "true_false",
                "listening_mcq",
                "listening_fill",
              ],
              example: "listening_mcq",
            },
            instruction: {
              type: "string",
              example: "Listen and choose the correct answer",
            },
            contentJson: {
              type: "object",
              example: {
                audio: "audio/unit1/listen1.mp3",
                question: "What subject does Nam like?",
                options: ["Maths", "English", "Science"],
                correct: "English",
              },
            },
            orderNumber: {
              type: "integer",
              example: 1,
            },
          },
        },
        SubmitAnswerRequest: {
          type: "object",
          required: ["questionId", "userAnswer"],
          properties: {
            questionId: {
              type: "integer",
              example: 1,
            },
            userAnswer: {
              type: "object",
              example: {
                answer: "English",
              },
            },
          },
        },
        SubmitAnswerResponse: {
          type: "object",
          properties: {
            questionId: {
              type: "integer",
              example: 1,
            },
            isCorrect: {
              type: "boolean",
              example: true,
            },
            score: {
              type: "number",
              example: 1.0,
            },
            userAnswer: {
              type: "object",
            },
            correctAnswer: {
              type: "object",
            },
          },
        },
        Progress: {
          type: "object",
          properties: {
            userId: {
              type: "string",
              format: "uuid",
            },
            lessonId: {
              type: "integer",
            },
            completedPercent: {
              type: "number",
              example: 75.5,
            },
            startedAt: {
              type: "string",
              format: "date-time",
            },
            updatedAt: {
              type: "string",
              format: "date-time",
            },
          },
        },
        // Achievement Schemas
        Achievement: {
          type: "object",
          properties: {
            achievementId: {
              type: "string",
              format: "uuid",
              example: "123e4567-e89b-12d3-a456-426614174000",
            },
            title: {
              type: "string",
              example: "First Lesson Complete",
            },
            description: {
              type: "string",
              example: "Complete your first lesson",
            },
            iconUrl: {
              type: "string",
              example: "icons/first-lesson.png",
            },
            requirement: {
              type: "object",
              example: { lessonsCompleted: 1 },
            },
          },
        },
        UserAchievement: {
          type: "object",
          properties: {
            userId: {
              type: "string",
              format: "uuid",
            },
            achievementId: {
              type: "string",
              format: "uuid",
            },
            awardedAt: {
              type: "string",
              format: "date-time",
            },
            achievement: {
              $ref: "#/components/schemas/Achievement",
            },
          },
        },
        // SRS Schemas
        UserSrsItem: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid",
            },
            userId: {
              type: "string",
              format: "uuid",
            },
            contentId: {
              type: "string",
              example: "vocab_001",
            },
            contentType: {
              type: "string",
              enum: ["vocabulary", "grammar"],
              example: "vocabulary",
            },
            interval: {
              type: "integer",
              example: 1,
            },
            easinessFactor: {
              type: "number",
              example: 2.5,
            },
            repetitions: {
              type: "integer",
              example: 0,
            },
            nextReviewAt: {
              type: "string",
              format: "date-time",
            },
          },
        },
        SrsStatistics: {
          type: "object",
          properties: {
            totalItems: {
              type: "integer",
              example: 100,
            },
            dueToday: {
              type: "integer",
              example: 15,
            },
            newItems: {
              type: "integer",
              example: 5,
            },
            masteredItems: {
              type: "integer",
              example: 50,
            },
          },
        },
        // Role & Claim Schemas
        Role: {
          type: "object",
          properties: {
            roleId: {
              type: "integer",
              example: 1,
            },
            name: {
              type: "string",
              example: "STUDENT",
            },
            description: {
              type: "string",
              example: "Student role",
            },
          },
        },
        Claim: {
          type: "object",
          properties: {
            claimId: {
              type: "integer",
              example: 1,
            },
            code: {
              type: "string",
              example: "DO_LESSON",
            },
          },
        },
        // Listening Content Schema
        ListeningContent: {
          type: "object",
          properties: {
            listeningId: {
              type: "integer",
              example: 1,
            },
            lessonId: {
              type: "integer",
              example: 1,
            },
            audioUrl: {
              type: "string",
              example: "audio/unit1/lesson1.mp3",
            },
            transcriptText: {
              type: "string",
              example: "Hi, I am Nam. I like English.",
            },
          },
        },
        Error: {
          type: "object",
          properties: {
            error: {
              type: "string",
              example: "Error message",
            },
            message: {
              type: "string",
              example: "Detailed error description",
            },
          },
        },
      },
    },
    tags: [
      {
        name: "Authentication",
        description: "User authentication and authorization endpoints",
      },
      {
        name: "Courses",
        description: "Course structure (Grades, Books, Units)",
      },
      {
        name: "Lessons",
        description: "Lesson management and content",
      },
      {
        name: "Questions",
        description: "Questions and answer submission",
      },
      {
        name: "Progress",
        description: "User progress tracking",
      },
      {
        name: "Achievements",
        description: "User achievements and gamification",
      },
      {
        name: "SRS",
        description: "Spaced Repetition System for vocabulary review",
      },
      {
        name: "Roles",
        description: "Role-based access control management",
      },
      {
        name: "Listening",
        description: "Listening content management",
      },
      {
        name: "Reading",
        description: "Reading content management",
      },
      {
        name: "Writing",
        description: "Writing content management",
      },
      {
        name: "Speaking",
        description: "Speaking content management",
      },
      {
        name: "Grammar",
        description: "Grammar content management",
      },
      {
        name: "Vocabulary",
        description: "Vocabulary management",
      },
      {
        name: "Gamification",
        description: "Gamification features (XP, streak, leaderboard)",
      },
      {
        name: "Category",
        description: "Category management for questions",
      },
      {
        name: "Upload",
        description: "File upload endpoints (audio, images)",
      },
      {
        name: "Health",
        description: "Health check endpoints",
      },
    ],
  },
  apis: [
    "./src/routes/*.{ts,js}",
    "./src/controllers/*.{ts,js}",
    "./src/config/swagger.annotations.{ts,js}",
    "./dist/routes/*.js",
    "./dist/controllers/*.js",
    "./dist/config/swagger.annotations.js",
  ],
};

export const swaggerSpec = swaggerJsdoc(options);
