import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../types";
import { ChatService } from "../services/ChatService";
import { BehaviorService } from "../services/BehaviorService";

const chatService = new ChatService();
const behaviorService = new BehaviorService();

export class ChatController {
  async send(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      // Aceita tanto "message" (frontend) quanto "mensagem" (schema interno)
      const mensagem = req.body.message ?? req.body.mensagem;
      const resposta = await chatService.sendMessage(req.user.id, mensagem);
      res.status(200).json({ sucesso: true, reply: resposta, dados: { resposta } });
    } catch (err) { next(err); }
  }

  async history(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const historico = await chatService.getHistory(req.user.id);
      res.status(200).json({ sucesso: true, dados: historico });
    } catch (err) { next(err); }
  }

  async getInsights(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const ctx = await behaviorService.buildUserContext(req.user.id);
      const insight = await behaviorService.generateInsight(req.user.id, ctx);
      res.status(200).json({ sucesso: true, insight });
    } catch (err) { next(err); }
  }
}