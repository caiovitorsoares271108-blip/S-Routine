import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../types";
import { EventService } from "../services/EventService";

const eventService = new EventService();

export class EventController {
  async create(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await eventService.create(req.user.id, req.body);
      res.status(201).json({ sucesso: true, event, dados: event });
    } catch (err) { next(err); }
  }

  async list(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const date = req.query.date as string | undefined;
      const events = await eventService.listByUser(req.user.id, date);
      // Compatível com o frontend que espera .events
      res.status(200).json({ sucesso: true, events, dados: events });
    } catch (err) { next(err); }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      await eventService.delete(req.user.id, req.params.id);
      res.status(200).json({ sucesso: true, mensagem: "Evento removido." });
    } catch (err) { next(err); }
  }

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await eventService.update(req.user.id, req.params.id, req.body);
      res.status(200).json({ sucesso: true, event, dados: event });
    } catch (err) { next(err); }
  }
}
