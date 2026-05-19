import { Router } from "express";
import { TaskController } from "../controllers/TaskController";
import { authMiddleware } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { UpdateTaskStatusSchema } from "../schemas/task.schema";

const router = Router();
const ctrl = new TaskController();

router.put("/status", authMiddleware, validate(UpdateTaskStatusSchema), (req, res, next) => ctrl.updateStatus(req as any, res, next));
router.get("/optimize", authMiddleware, (req, res, next) => ctrl.optimizeRoutine(req as any, res, next));

export default router;
