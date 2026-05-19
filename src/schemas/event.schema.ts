import { z } from "zod";

export const CreateEventSchema = z.object({
  title:         z.string().min(1).max(200),
  date:          z.string().optional(),
  time:          z.string().min(1),
  color:         z.string().optional(),
  alarm:         z.boolean().optional(),
  alarmBefore:   z.number().int().min(0).max(60).optional(),
  alarm_enabled: z.boolean().optional(),
  alarm_before:  z.number().int().min(0).max(60).optional(),
  alarm_sound:   z.string().optional(),
});