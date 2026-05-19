import { Router } from "express";
import { RoutineController } from "../controllers/RoutineController";
import { authMiddleware } from "../middlewares/auth";

const router = Router();
const ctrl = new RoutineController();

router.get("/", authMiddleware, (req, res, next) => ctrl.getActive(req as any, res, next));
router.post("/", authMiddleware, (req, res, next) => ctrl.save(req as any, res, next));
router.post("/generate", authMiddleware, (req, res, next) => ctrl.generate(req as any, res, next));

export default router;
