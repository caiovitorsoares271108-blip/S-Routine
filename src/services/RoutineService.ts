import { supabase } from "../config/supabase";
import { AIService } from "./AIService";
import { AppError } from "../middlewares/errorHandler";
import { Routine, RoutineTask } from "../types";

const aiService = new AIService();

export class RoutineService {
  async save(userId: string, routine: Omit<Routine, "id" | "user_id" | "created_at">): Promise<Routine> {
    // Desativa rotinas anteriores
    await supabase.from("routines").update({ is_active: false }).eq("user_id", userId);

    const { data, error } = await supabase
      .from("routines")
      .insert([{ ...routine, user_id: userId, is_active: true }])
      .select()
      .single();
    if (error) throw new AppError(500, `Erro ao salvar rotina: ${error.message}`);
    return data as Routine;
  }

  async getActive(userId: string): Promise<Routine | null> {
    const { data, error } = await supabase
      .from("routines")
      .select("*")
      .eq("user_id", userId)
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw new AppError(500, `Erro ao buscar rotina: ${error.message}`);
    return data as Routine | null;
  }

  async generate(userProfile: {
    profile: string;
    level: string;
    goals: string[];
    wake_time: string;
    sleep_time: string;
    active_days: string[];
  }): Promise<RoutineTask[]> {
    const prompt = `
Crie uma rotina diária para:
- Perfil: ${userProfile.profile}
- Nível de disciplina: ${userProfile.level}
- Objetivos: ${userProfile.goals.join(", ")}
- Acorda às ${userProfile.wake_time}, dorme às ${userProfile.sleep_time}
- Dias ativos: ${userProfile.active_days.join(", ")}

Retorne SOMENTE um JSON array de tarefas no formato:
[{"e":"emoji","l":"nome da tarefa","t":"HH:mm","c":"categoria"}]
Inclua entre 6 e 10 tarefas realistas e motivadoras. Sem texto extra.
`.trim();

    const response = await aiService.call(prompt, "Você é um especialista em produtividade e criação de rotinas saudáveis.");
    const match = response.match(/\[[\s\S]*?\]/);
    if (!match) throw new AppError(422, "Erro ao gerar rotina com IA.");

    try {
      return JSON.parse(match[0]) as RoutineTask[];
    } catch {
      throw new AppError(422, "IA retornou formato de rotina inválido.");
    }
  }
}
