import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../types";
import { RoutineService } from "../services/RoutineService";
import { AuthService } from "../services/AuthService";

const routineService = new RoutineService();
const authService = new AuthService();

export class RoutineController {
  // GET /api/user-routine
  async getActive(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const routine = await routineService.getActive(req.user.id);
      res.status(200).json({ sucesso: true, routine });
    } catch (err) { next(err); }
  }

  // POST /api/user-routine
  async save(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      // Salva o perfil do usuário junto com a rotina
      const { routine, profile } = req.body;
      if (profile) {
        await authService.updateProfile(req.user.id, profile);
      }
      const saved = await routineService.save(req.user.id, routine);
      res.status(201).json({ sucesso: true, routine: saved });
    } catch (err) { next(err); }
  }

  // POST /api/user-routine/generate
  async generate(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const profile = await authService.getProfile(req.user.id) as any;
      const tasks = await routineService.generate({
        profile: profile?.profile ?? "Estudiante",
        level: profile?.level ?? "Intermediário",
        goals: profile?.goals ?? [],
        wake_time: profile?.wake_time ?? "07:00",
        sleep_time: profile?.sleep_time ?? "23:00",
        active_days: profile?.active_days ?? ["Seg","Ter","Qua","Qui","Sex"],
      });
      res.status(200).json({ sucesso: true, tasks });
    } catch (err) { next(err); }
  }
}