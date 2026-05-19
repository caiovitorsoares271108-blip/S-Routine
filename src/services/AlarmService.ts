import { supabase } from "../config/supabase";
import { AppError } from "../middlewares/errorHandler";
import { RoutineAlarm, AlarmSound } from "../types";

export class AlarmService {
  // ─── Alarmes de rotina ──────────────────────────────────────────────────────

  async upsertRoutineAlarm(
    userId: string,
    routineId: string,
    taskIndex: number,
    data: {
      taskTitle?: string;
      taskTime?: string;
      enabled: boolean;
      alarmBefore: number;
      alarmSound?: string;
    }
  ): Promise<RoutineAlarm> {
    const { data: alarm, error } = await supabase
      .from("routine_alarms")
      .upsert(
        {
          user_id: userId,
          routine_id: routineId,
          task_index: taskIndex,
          task_title: data.taskTitle,
          task_time: data.taskTime,
          enabled: data.enabled,
          alarm_before: data.alarmBefore,
          alarm_sound: data.alarmSound ?? "default",
        },
        { onConflict: "user_id,routine_id,task_index" }
      )
      .select()
      .single();

    if (error) throw new AppError(500, `Erro ao salvar alarme: ${error.message}`);
    return alarm as RoutineAlarm;
  }

  async listRoutineAlarms(userId: string, routineId: string): Promise<RoutineAlarm[]> {
    const { data, error } = await supabase
      .from("routine_alarms")
      .select("*")
      .eq("user_id", userId)
      .eq("routine_id", routineId);
    if (error) throw new AppError(500, `Erro ao listar alarmes: ${error.message}`);
    return data as RoutineAlarm[];
  }

  async deleteRoutineAlarm(userId: string, alarmId: string): Promise<void> {
    const { error } = await supabase
      .from("routine_alarms")
      .delete()
      .eq("id", alarmId)
      .eq("user_id", userId);
    if (error) throw new AppError(500, `Erro ao deletar alarme: ${error.message}`);
  }

  async updateAlarmSound(userId: string, routineId: string, taskIndex: number, soundId: string): Promise<void> {
    const { error } = await supabase
      .from("routine_alarms")
      .update({ alarm_sound: soundId })
      .eq("user_id", userId)
      .eq("routine_id", routineId)
      .eq("task_index", taskIndex);
    if (error) throw new AppError(500, `Erro ao atualizar som do alarme: ${error.message}`);
  }

  // ─── Catálogo de sons ───────────────────────────────────────────────────────
  async listSounds(): Promise<AlarmSound[]> {
    const { data, error } = await supabase
      .from("alarm_sounds")
      .select("*")
      .order("is_default", { ascending: false });
    if (error) throw new AppError(500, `Erro ao listar sons: ${error.message}`);
    return data as AlarmSound[];
  }

  // ─── Alarmes de eventos (via tabela events) ─────────────────────────────────
  async updateEventAlarm(
    userId: string,
    eventId: string,
    alarmEnabled: boolean,
    alarmBefore: number,
    alarmSound: string
  ): Promise<void> {
    const { error } = await supabase
      .from("events")
      .update({ alarm_enabled: alarmEnabled, alarm_before: alarmBefore, alarm_sound: alarmSound })
      .eq("id", eventId)
      .eq("user_id", userId);
    if (error) throw new AppError(500, `Erro ao atualizar alarme do evento: ${error.message}`);
  }
}
