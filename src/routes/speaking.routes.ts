import { Router } from "express";
import { SpeakingController } from "../controllers/speaking.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();
const speakingController = new SpeakingController();

router.get("/", authenticate, speakingController.getAll);
router.get("/:id", authenticate, speakingController.getById);
router.get("/lesson/:lessonId", authenticate, speakingController.getByLesson);
router.post("/", authenticate, speakingController.create);
router.put("/:id", authenticate, speakingController.update);
router.delete("/:id", authenticate, speakingController.delete);

export default router;
