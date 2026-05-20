import { Router } from "express";
import { AlarmController } from "../controllers/AlarmController";
import { authMiddleware } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { UpsertAlarmSchema, UpdateSoundSchema } from "../schemas/alarm.schema";

const router = Router();
const ctrl = new AlarmController();

// Alarmes de rotina
router.post("/routine-alarms", authMiddleware, validate(UpsertAlarmSchema), (req, res, next) => ctrl.upsert(req as any, res, next));
router.get("/routine-alarms/:routineId", authMiddleware, (req, res, next) => ctrl.listByRoutine(req as any, res, next));
router.delete("/routine-alarms/:alarmId", authMiddleware, (req, res, next) => ctrl.delete(req as any, res, next));
router.patch("/routine-alarms/sound", authMiddleware, validate(UpdateSoundSchema), (req, res, next) => ctrl.updateSound(req as any, res, next));

// Catálogo de sons
router.get("/alarm-sounds", authMiddleware, (req, res, next) => ctrl.listSounds(req as any, res, next));

// Alarme de evento
router.patch("/event-alarm/:eventId", authMiddleware, (req, res, next) => ctrl.updateEventAlarm(req as any, res, next));

export default router;
