import { PrismaClient } from "@prisma/client";

// Singleton pattern for Prisma Client
class DatabaseClient {
  private static instance: PrismaClient;

  private constructor() {}

  public static getInstance(): PrismaClient {
    if (!DatabaseClient.instance) {
      DatabaseClient.instance = new PrismaClient({
        log:
          process.env.NODE_ENV === "development"
            ? ["query", "error", "warn"]
            : ["error"],
      });
    }
    return DatabaseClient.instance;
  }

  public static async disconnect(): Promise<void> {
    if (DatabaseClient.instance) {
      await DatabaseClient.instance.$disconnect();
    }
  }
}

export const prisma = DatabaseClient.getInstance();
export default prisma;

// Handle graceful shutdown
process.on("beforeExit", async () => {
  await DatabaseClient.disconnect();
});

process.on("SIGINT", async () => {
  await DatabaseClient.disconnect();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await DatabaseClient.disconnect();
  process.exit(0);
});
