import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../types";
import { AlarmService } from "../services/AlarmService";

const alarmService = new AlarmService();

export class AlarmController {
  async upsert(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { routineId, taskIndex, taskTitle, taskTime, enabled, alarmBefore, alarmSound } = req.body;
      const alarm = await alarmService.upsertRoutineAlarm(
        req.user.id, routineId, taskIndex, { taskTitle, taskTime, enabled, alarmBefore, alarmSound }
      );
      res.status(200).json({ sucesso: true, alarm });
    } catch (err) { next(err); }
  }

  async listByRoutine(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const alarms = await alarmService.listRoutineAlarms(req.user.id, req.params.routineId);
      res.status(200).json({ sucesso: true, alarms });
    } catch (err) { next(err); }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      await alarmService.deleteRoutineAlarm(req.user.id, req.params.alarmId);
      res.status(200).json({ sucesso: true, mensagem: "Alarme removido." });
    } catch (err) { next(err); }
  }

  async updateSound(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { routineId, taskIndex, soundId } = req.body;
      await alarmService.updateAlarmSound(req.user.id, routineId, taskIndex, soundId);
      res.status(200).json({ sucesso: true, mensagem: "Som atualizado." });
    } catch (err) { next(err); }
  }

  async listSounds(_req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const sounds = await alarmService.listSounds();
      res.status(200).json({ sucesso: true, sounds });
    } catch (err) { next(err); }
  }

  async updateEventAlarm(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { alarm_enabled, alarm_before, alarm_sound } = req.body;
      await alarmService.updateEventAlarm(
        req.user.id, req.params.eventId, alarm_enabled, alarm_before, alarm_sound
      );
      res.status(200).json({ sucesso: true, mensagem: "Alarme do evento atualizado." });
    } catch (err) { next(err); }
  }
}
