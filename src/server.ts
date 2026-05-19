import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env";
import { generalLimiter } from "./middlewares/rateLimiter";
import { globalErrorHandler, notFoundHandler } from "./middlewares/errorHandler";

import authRoutes    from "./routes/auth.routes";
import chatRoutes    from "./routes/chat.routes";
import eventRoutes   from "./routes/event.routes";
import alarmRoutes   from "./routes/alarm.routes";
import taskRoutes    from "./routes/task.routes";
import aiRoutes      from "./routes/ai.routes";
import routineRoutes from "./routes/routine.routes";

const app = express();

// ─── Seguranca e parsers ────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: [env.FRONTEND_URL, "http://localhost:5173", "http://localhost:4173"],
  credentials: true,
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(generalLimiter);

// ─── Health check ───────────────────────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString(), env: env.NODE_ENV });
});

// ─── API Routes ─────────────────────────────────────────────────────────────
app.use("/api/auth",         authRoutes);
app.use("/api/chat",         chatRoutes);
app.use("/api/events",       eventRoutes);
app.use("/api",              alarmRoutes);
app.use("/api/tarefas",      taskRoutes);
app.use("/api/task-behavior", (() => {
  const r = express.Router();
  const { TaskController } = require("./controllers/TaskController");
  const { authMiddleware }  = require("./middlewares/auth");
  const ctrl = new TaskController();
  r.post("/", authMiddleware, (req: any, res: any, next: any) => ctrl.recordBehavior(req, res, next));
  return r;
})());
app.use("/api/ia",           aiRoutes);
app.use("/api/user-routine", routineRoutes);

// ─── 404 + Error handler ───────────────────────────────────────────────────
app.use(notFoundHandler);
app.use(globalErrorHandler);

// ─── Start ──────────────────────────────────────────────────────────────────
const PORT = Number(env.PORT) || 3001;
app.listen(PORT, () => {
  console.log(`S-Routine Backend rodando na porta ${PORT} [${env.NODE_ENV}]`);
});

export default app;
