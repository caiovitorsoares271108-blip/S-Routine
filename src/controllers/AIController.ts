import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../types";
import { AIAgentService } from "../services/AIAgentService";

const aiAgentService = new AIAgentService();

export class AIController {
  async processAction(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const mensagem = req.body.mensagem ?? req.body.message;
      const resultado = await aiAgentService.processAction(req.user.id, mensagem);
      res.status(200).json({ sucesso: true, dados: resultado });
    } catch (err) { next(err); }
  }
}