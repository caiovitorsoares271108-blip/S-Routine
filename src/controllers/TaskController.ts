import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../types";
import { TaskService } from "../services/TaskService";
import { BehaviorService } from "../services/BehaviorService";

const taskService = new TaskService();
const behaviorService = new BehaviorService();

export class TaskController {
  async updateStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tarefaId, status } = req.body;
      await taskService.updateStatus(req.user.id, tarefaId, status);
      res.status(200).json({ sucesso: true, mensagem: "Status atualizado." });
    } catch (err) { next(err); }
  }

  async optimizeRoutine(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const resultado = await taskService.optimizeRoutine(req.user.id);
      res.status(200).json({ sucesso: true, dados: resultado });
    } catch (err) { next(err); }
  }

  // POST /api/task-behavior — registra comportamento de conclusão
  async recordBehavior(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { routineId, taskIndex, taskTitle, taskTime, completed } = req.body;
      await behaviorService.recordTaskBehavior(
        req.user.id, routineId, taskIndex, taskTitle, taskTime, completed
      );
      // Gera insights assíncronos sem bloquear
      behaviorService.buildUserContext(req.user.id)
        .then((ctx) => behaviorService.generateInsight(req.user.id, ctx))
        .catch(console.error);
      res.status(200).json({ sucesso: true });
    } catch (err) { next(err); }
  }
}