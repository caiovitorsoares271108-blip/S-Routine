import { z } from "zod";

export const UpsertAlarmSchema = z.object({
  routineId:   z.string().min(1),
  taskIndex:   z.number().int().min(0),
  taskTitle:   z.string().optional(),
  taskTime:    z.string().optional(),
  enabled:     z.boolean(),
  alarmBefore: z.number().int().min(0).max(60).default(10),
  alarmSound:  z.string().optional(),
});

export const UpdateSoundSchema = z.object({
  routineId:  z.string().min(1),
  taskIndex:  z.number().int().min(0),
  soundId:    z.string().min(1),
});
