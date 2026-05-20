import { Router } from "express";
import { ChatController } from "../controllers/ChatController";
import { authMiddleware } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { ChatMessageSchema } from "../schemas/chat.schema";

const router = Router();
const ctrl = new ChatController();

router.post("/", authMiddleware, validate(ChatMessageSchema), (req, res, next) => ctrl.send(req as any, res, next));
router.get("/history", authMiddleware, (req, res, next) => ctrl.history(req as any, res, next));
router.get("/insights", authMiddleware, (req, res, next) => ctrl.getInsights(req as any, res, next));

export default router;
