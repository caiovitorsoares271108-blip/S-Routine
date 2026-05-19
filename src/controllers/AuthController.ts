import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/AuthService";
import { AuthenticatedRequest } from "../types";

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body;
      const { token, userId } = await authService.register(email, password);
      res.status(201).json({ sucesso: true, token, userId });
    } catch (err) { next(err); }
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body;
      const { token, userId } = await authService.login(email, password);
      res.status(200).json({ sucesso: true, token, userId });
    } catch (err) { next(err); }
  }

  async getProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const profile = await authService.getProfile(req.user.id);
      res.status(200).json({ sucesso: true, dados: profile });
    } catch (err) { next(err); }
  }

  async updateProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      await authService.updateProfile(req.user.id, req.body);
      res.status(200).json({ sucesso: true, mensagem: "Perfil atualizado." });
    } catch (err) { next(err); }
  }
}