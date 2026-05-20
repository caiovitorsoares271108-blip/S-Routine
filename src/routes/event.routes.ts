import { Router } from "express";
import { EventController } from "../controllers/EventController";
import { authMiddleware } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { CreateEventSchema } from "../schemas/event.schema";

const router = Router();
const ctrl = new EventController();

router.post("/", authMiddleware, validate(CreateEventSchema), (req, res, next) => ctrl.create(req as any, res, next));
router.get("/", authMiddleware, (req, res, next) => ctrl.list(req as any, res, next));
router.put("/:id", authMiddleware, (req, res, next) => ctrl.update(req as any, res, next));
router.delete("/:id", authMiddleware, (req, res, next) => ctrl.delete(req as any, res, next));

export default router;
