import { Router } from "express";
import { WritingController } from "../controllers/writing.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();
const writingController = new WritingController();

router.get("/", authenticate, writingController.getAll);
router.get("/:id", authenticate, writingController.getById);
router.get("/lesson/:lessonId", authenticate, writingController.getByLesson);
router.post("/", authenticate, writingController.create);
router.put("/:id", authenticate, writingController.update);
router.delete("/:id", authenticate, writingController.delete);

export default router;
