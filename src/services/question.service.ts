import { QuestionRepository } from "../repositories/question.repository.js";
import { ProgressRepository } from "../repositories/progress.repository.js";
import { AppError } from "../utils/errors.js";
import type { QuestionSubmission } from "../types/index.js";
import { prisma } from "../config/database.js";

export class QuestionService {
  private questionRepository: QuestionRepository;
  private progressRepository: ProgressRepository;

  constructor() {
    this.questionRepository = new QuestionRepository();
    this.progressRepository = new ProgressRepository();
  }

  async getQuestionById(questionId: number) {
    const question = await this.questionRepository.findById(questionId);
    if (!question) {
      throw new AppError("Question not found", 404);
    }

    return question;
  }

  async getQuestionsByLesson(lessonId: number, userId?: string) {
    const questions = await this.questionRepository.findByLessonId(lessonId);

    // Get user progress for each question if userId provided
    if (userId) {
      const questionsWithProgress = await Promise.all(
        questions.map(async (question: any) => {
          const progress = await this.questionRepository.getUserAnswer(
            userId,
            question.questionId
          );
          return {
            ...question,
            userProgress: progress,
          };
        })
      );
      return questionsWithProgress;
    }

    return questions;
  }

  async submitAnswer(userId: string, submission: QuestionSubmission) {
    const question = await this.questionRepository.findById(
      submission.questionId
    );
    if (!question) {
      throw new AppError("Question not found", 404);
    }

    // Check answer and calculate score
    const { isCorrect, score } = this.checkAnswer(
      question,
      submission.userAnswer
    );

    // Save user answer
    const result = await this.questionRepository.saveUserAnswer(
      userId,
      submission.questionId,
      submission.userAnswer,
      score,
      isCorrect
    );

    // Update lesson progress
    await this.updateLessonProgressFromQuestions(userId, question.lessonId);

    return {
      questionId: submission.questionId,
      isCorrect,
      score,
      maxScore: question.points || 1,
      userAnswer: submission.userAnswer,
      correctAnswer: this.getCorrectAnswer(question),
      explanation: question.explanation,
    };
  }

  private checkAnswer(
    question: any,
    userAnswer: any
  ): { isCorrect: boolean; score: number } {
    const { questionType, correctAnswer, contentJson, points = 1 } = question;

    switch (questionType) {
      case "multiple_choice":
      case "listening_multiple_choice":
      case "phonetics_pronunciation":
      case "phonetics_stress":
        const isCorrectMcq = userAnswer === correctAnswer;
        return { isCorrect: isCorrectMcq, score: isCorrectMcq ? points : 0 };

      case "fill_in_blank":
      case "listening_fill_blank":
        const blanks = contentJson.blanks || [];
        const userBlanks = userAnswer;

        let correctCount = 0;
        blanks.forEach((blank: any) => {
          const position = blank.position.toString();
          const userValue = userBlanks[position];
          const acceptedAnswers = blank.acceptedAnswers || [];

          if (
            userValue &&
            acceptedAnswers.some(
              (ans: string) =>
                ans.toLowerCase().trim() === userValue.toLowerCase().trim()
            )
          ) {
            correctCount++;
          }
        });

        const fillScore =
          blanks.length > 0 ? (correctCount / blanks.length) * points : 0;
        return {
          isCorrect: fillScore === points,
          score: fillScore,
        };

      case "true_false":
      case "listening_true_false":
        const isCorrectTf = userAnswer === correctAnswer;
        return { isCorrect: isCorrectTf, score: isCorrectTf ? points : 0 };

      case "matching":
        const correctMatches = correctAnswer;
        let matchCount = 0;
        let totalMatches = Object.keys(correctMatches).length;

        for (const [key, value] of Object.entries(userAnswer)) {
          if (correctMatches[key] === value) {
            matchCount++;
          }
        }

        const matchScore =
          totalMatches > 0 ? (matchCount / totalMatches) * points : 0;
        return {
          isCorrect: matchScore === points,
          score: matchScore,
        };

      case "word_form":
      case "sentence_transformation":
        const acceptedAnswers = contentJson.acceptedAnswers || [correctAnswer];
        const userAnswerTrimmed =
          typeof userAnswer === "string" ? userAnswer.toLowerCase().trim() : "";
        const isCorrectTransform = acceptedAnswers.some(
          (ans: string) => ans.toLowerCase().trim() === userAnswerTrimmed
        );
        return {
          isCorrect: isCorrectTransform,
          score: isCorrectTransform ? points : 0,
        };

      case "word_arrangement":
        const correctSentence = correctAnswer
          .toLowerCase()
          .replace(/\s+/g, " ")
          .trim();
        const userSentence =
          typeof userAnswer === "string"
            ? userAnswer.toLowerCase().replace(/\s+/g, " ").trim()
            : "";
        const isCorrectArrangement = userSentence === correctSentence;
        return {
          isCorrect: isCorrectArrangement,
          score: isCorrectArrangement ? points : 0,
        };

      default:
        // For writing, speaking, etc., manual grading needed
        return { isCorrect: false, score: 0 };
    }
  }

  private getCorrectAnswer(question: any): any {
    return question.correctAnswer;
  }

  private async updateLessonProgressFromQuestions(
    userId: string,
    lessonId: number
  ) {
    // Get all questions for the lesson
    const questions = await this.questionRepository.findByLessonId(lessonId);

    if (questions.length === 0) {
      return;
    }

    // Get user progress for all questions
    const userProgress = await this.questionRepository.getUserQuestionProgress(
      userId,
      lessonId
    );

    // Calculate completion percentage
    const completedPercent = (userProgress.length / questions.length) * 100;

    // Update lesson progress
    await this.progressRepository.updateLessonProgress(
      userId,
      lessonId,
      completedPercent
    );
  }

  async getUserQuestionResult(userId: string, questionId: number) {
    const result = await this.questionRepository.getUserAnswer(
      userId,
      questionId
    );
    if (!result) {
      throw new AppError("No answer found for this question", 404);
    }

    return result;
  }

  async createQuestion(data: any) {
    // Validate lesson exists
    const lesson = await prisma.lesson.findUnique({
      where: { lessonId: data.lessonId },
    });
    if (!lesson) {
      throw new AppError("Lesson not found", 404);
    }

    // Prepare question data
    const questionData: any = {
      lesson: {
        connect: { lessonId: data.lessonId },
      },
      questionType: data.questionType,
      instruction: data.instruction,
      questionText: data.questionText,
      contentJson: data.contentJson,
      correctAnswer: data.correctAnswer,
      explanation: data.explanation,
      audioUrl: data.audioUrl,
      imageUrl: data.imageUrl,
      orderNumber: data.orderNumber,
      difficulty: data.difficulty,
      points: data.points || 1,
      timeLimit: data.timeLimit,
    };

    // Handle categoryIds if provided
    if (data.categoryIds && data.categoryIds.length > 0) {
      questionData.questionCategories = {
        create: data.categoryIds.map((categoryId: number) => ({
          category: { connect: { categoryId } },
        })),
      };
    }

    // Handle vocabularyIds if provided
    if (data.vocabularyIds && data.vocabularyIds.length > 0) {
      questionData.questionVocabularies = {
        create: data.vocabularyIds.map((vocabularyId: number) => ({
          vocabulary: { connect: { vocabularyId } },
        })),
      };
    }

    // Create question
    const question = await this.questionRepository.create(questionData);

    return question;
  }

  async updateQuestion(questionId: number, data: any) {
    const question = await this.questionRepository.findById(questionId);
    if (!question) {
      throw new AppError("Question not found", 404);
    }

    // Transform lessonId to Prisma relation format
    const updateData: any = { ...data };

    // Remove fields that need special handling
    delete updateData.categoryIds;
    delete updateData.vocabularyIds;

    if (data.lessonId) {
      const lesson = await prisma.lesson.findUnique({
        where: { lessonId: data.lessonId },
      });
      if (!lesson) {
        throw new AppError("Lesson not found", 404);
      }
      // Convert lessonId to nested relation
      delete updateData.lessonId;
      updateData.lesson = {
        connect: { lessonId: data.lessonId },
      };
    }

    // Handle categoryIds if provided - replace all existing
    if (data.categoryIds !== undefined) {
      updateData.questionCategories = {
        deleteMany: {},
        create: data.categoryIds.map((categoryId: number) => ({
          category: { connect: { categoryId } },
        })),
      };
    }

    // Handle vocabularyIds if provided - replace all existing
    if (data.vocabularyIds !== undefined) {
      updateData.questionVocabularies = {
        deleteMany: {},
        create: data.vocabularyIds.map((vocabularyId: number) => ({
          vocabulary: { connect: { vocabularyId } },
        })),
      };
    }

    const updated = await this.questionRepository.update(
      questionId,
      updateData
    );
    return updated;
  }

  async deleteQuestion(questionId: number) {
    const question = await this.questionRepository.findById(questionId);
    if (!question) {
      throw new AppError("Question not found", 404);
    }

    await this.questionRepository.delete(questionId);
    return { message: "Question deleted successfully" };
  }

  async getQuestionsByType(questionType: string) {
    return this.questionRepository.findByType(questionType as any);
  }

  async getQuestionsByDifficulty(difficulty: string) {
    return this.questionRepository.findByDifficulty(difficulty);
  }

  async getAllQuestions() {
    return this.questionRepository.findAll();
  }
}
