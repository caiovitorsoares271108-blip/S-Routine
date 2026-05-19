import { Router } from "express";
import { AuthController } from "../controllers/AuthController";
import { authMiddleware } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { RegisterSchema, LoginSchema } from "../schemas/auth.schema";

const router = Router();
const ctrl = new AuthController();

router.post("/register", validate(RegisterSchema), (req, res, next) => ctrl.register(req, res, next));
router.post("/login", validate(LoginSchema), (req, res, next) => ctrl.login(req, res, next));
router.get("/profile", authMiddleware, (req, res, next) => ctrl.getProfile(req as any, res, next));
router.put("/profile", authMiddleware, (req, res, next) => ctrl.updateProfile(req as any, res, next));

export default router;
