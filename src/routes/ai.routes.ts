import { Router } from "express";
import { AIController } from "../controllers/AIController";
import { authMiddleware } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { AIActionSchema } from "../schemas/ai.schema";
import { aiLimiter } from "../middlewares/rateLimiter";

const router = Router();
const ctrl = new AIController();

router.post("/acao", authMiddleware, aiLimiter, validate(AIActionSchema), (req, res, next) => ctrl.processAction(req as any, res, next));

export default router;
