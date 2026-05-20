import { supabase } from "../config/supabase";
import { AppError } from "../middlewares/errorHandler";
import { Evento } from "../types";

export class EventService {
  async create(userId: string, data: Partial<Evento>): Promise<Evento> {
    const { data: event, error } = await supabase
      .from("events")
      .insert([{
        user_id: userId,
        title: data.title,
        date: data.date || new Date().toISOString().split("T")[0],
        time: data.time || "08:00",
        color: data.color || "bg-violet-500",
        alarm_enabled: data.alarm_enabled ?? false,
        alarm_before: data.alarm_before ?? 10,
        alarm_sound: data.alarm_sound ?? "default",
      }])
      .select()
      .single();

    if (error) throw new AppError(500, `Erro ao criar evento: ${error.message}`);
    return event as Evento;
  }

  async listByUser(userId: string, date?: string): Promise<Evento[]> {
    let query = supabase.from("events").select("*").eq("user_id", userId);
    if (date) query = query.eq("date", date);
    const { data, error } = await query.order("date").order("time");
    if (error) throw new AppError(500, `Erro ao listar eventos: ${error.message}`);
    return data as Evento[];
  }

  async delete(userId: string, eventId: string): Promise<void> {
    const { error } = await supabase.from("events")
      .delete().eq("id", eventId).eq("user_id", userId);
    if (error) throw new AppError(500, `Erro ao deletar evento: ${error.message}`);
  }

  async update(userId: string, eventId: string, data: Partial<Evento>): Promise<Evento> {
    const { data: updated, error } = await supabase.from("events")
      .update(data).eq("id", eventId).eq("user_id", userId).select().single();
    if (error) throw new AppError(500, `Erro ao atualizar evento: ${error.message}`);
    return updated as Evento;
  }
}
