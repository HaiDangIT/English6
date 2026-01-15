import { Router } from "express";
import { GrammarController } from "../controllers/grammar.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();
const grammarController = new GrammarController();

router.get("/", authenticate, grammarController.getAll);
router.get("/:id", authenticate, grammarController.getById);
router.get("/lesson/:lessonId", authenticate, grammarController.getByLesson);
router.post("/", authenticate, grammarController.create);
router.put("/:id", authenticate, grammarController.update);
router.delete("/:id", authenticate, grammarController.delete);

export default router;
