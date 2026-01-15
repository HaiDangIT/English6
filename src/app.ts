import express, { type Application } from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger.js";
import { errorHandler, notFoundHandler } from "./utils/errorHandler.js";
import mainRouter from "./routes/main.js";

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Create and configure Express application
 */
export function createApp(): Application {
  const app: Application = express();

  // ============================================
  // MIDDLEWARE
  // ============================================

  // CORS - Enable Cross-Origin Resource Sharing
  app.use(cors());

  // Body Parsers - Tăng limit lên 50MB để hỗ trợ upload audio/image
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // Request Logging Middleware with Status Code
  app.use((req, res, next) => {
    const startTime = Date.now();
    const timestamp = new Date().toISOString();
    const protocol = req.protocol.toUpperCase(); // HTTP or HTTPS

    // Capture response finish event
    res.on("finish", () => {
      const duration = Date.now() - startTime;
      const statusCode = res.statusCode;

      // Color code based on status
      let statusEmoji = "✅";
      if (statusCode >= 500) statusEmoji = "❌";
      else if (statusCode >= 400) statusEmoji = "⚠️";
      else if (statusCode >= 300) statusEmoji = "🔄";
      else if (statusCode >= 200) statusEmoji = "✅";

      console.log(
        `[${timestamp}] ${statusEmoji} ${protocol} ${req.method} ${req.path} - ${statusCode} - ${duration}ms`
      );
    });

    next();
  });

  // ============================================
  // HEALTH CHECK
  // ============================================

  app.get("/health", (req, res) => {
    res.json({
      status: "OK",
      message: "English Learning Platform API is running",
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || "development",
      version: "1.0.0",
    });
  });

  // ============================================
  // API DOCUMENTATION (Swagger)
  // ============================================

  // Swagger UI
  app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      customCss: ".swagger-ui .topbar { display: none }",
      customSiteTitle: "English Learning Platform API",
      customfavIcon: "/favicon.ico",
    })
  );

  // Swagger JSON endpoint
  app.get("/api-docs.json", (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.send(swaggerSpec);
  });

  // ============================================
  // API ROUTES
  // ============================================

  app.use("/api", mainRouter);

  // ============================================
  // STATIC FILES - Serve uploaded files
  // ============================================

  const uploadsPath = path.join(__dirname, "../uploads");
  app.use("/uploads", express.static(uploadsPath));

  // ============================================
  // ERROR HANDLING
  // ============================================

  // 404 Handler - Route not found
  app.use(notFoundHandler);

  // Global Error Handler (must be last)
  app.use(errorHandler);

  return app;
}
