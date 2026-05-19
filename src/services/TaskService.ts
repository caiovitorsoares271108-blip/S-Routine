import { supabase } from "../config/supabase";
import { AIService } from "./AIService";
import { AppError } from "../middlewares/errorHandler";
import { Tarefa } from "../types";

const aiService = new AIService();

export class TaskService {
  async updateStatus(userId: string, tarefaId: string, status: Tarefa["status"]): Promise<void> {
    const { error } = await supabase.from("tarefas")
      .update({ status }).eq("id", tarefaId).eq("user_id", userId);
    if (error) throw new AppError(500, `Erro ao atualizar tarefa: ${error.message}`);
  }

  async optimizeRoutine(userId: string): Promise<string> {
    const { data: tarefas, error } = await supabase
      .from("tarefas").select("titulo, horario, status").eq("user_id", userId);
    if (error) throw new AppError(500, `Erro ao buscar tarefas: ${error.message}`);

    const prompt = `Minhas tarefas: ${JSON.stringify(tarefas)}.
Crie uma rotina otimizada priorizando o que está pendente. Seja conciso, use emojis e listas.`;
    return aiService.call(prompt, "Você é um especialista em gestão de tempo e produtividade.");
  }
}
