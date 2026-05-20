import { supabase } from "../config/supabase";
import { AIService } from "./AIService";
import { BehaviorService } from "./BehaviorService";
import { AppError } from "../middlewares/errorHandler";
import { AIComando } from "../types";

const aiService = new AIService();
const behaviorService = new BehaviorService();

const SYSTEM_INSTRUCTIONS = `
Você é o agente de controle da agenda do S-Routine.
Interprete o pedido do usuário e responda APENAS com um JSON válido, sem texto extra, no formato:
{
  "acao": "CRIAR" | "EDITAR" | "DELETAR" | "NENHUMA",
  "titulo": "string",
  "hora": "HH:mm",
  "data": "YYYY-MM-DD (opcional, padrão hoje)",
  "eventId": "uuid (somente para EDITAR/DELETAR)"
}
Exemplos:
- "agendar reunião amanhã às 14h" → {"acao":"CRIAR","titulo":"Reunião","hora":"14:00","data":"(amanhã)"}
- "deletar evento X" → {"acao":"DELETAR","eventId":"...", "titulo":"X"}
Responda SOMENTE o JSON.
`.trim();

export class AIAgentService {
  async processAction(
    userId: string,
    mensagem: string
  ): Promise<{ resposta: string; acao: string }> {
    // Injeta contexto do usuário para que a IA saiba quais eventos já existem
    const ctx = await behaviorService.buildUserContext(userId);
    const eventosStr = ctx.upcomingEvents?.length
      ? `\nEventos já existentes: ${JSON.stringify(ctx.upcomingEvents)}`
      : "";

    const today = new Date().toISOString().split("T")[0];
    const prompt = `Data de hoje: ${today}.${eventosStr}\n\nPedido: ${mensagem}`;

    const aiResponse = await aiService.call(prompt, SYSTEM_INSTRUCTIONS);

    const jsonMatch = aiResponse.match(/\{[\s\S]*?\}/);
    if (!jsonMatch) {
      return { resposta: aiResponse, acao: "nenhuma" };
    }

    let comando: AIComando;
    try {
      comando = JSON.parse(jsonMatch[0]);
    } catch {
      throw new AppError(422, "A IA retornou um JSON inválido. Tente reformular o pedido.");
    }

    if (comando.acao === "CRIAR" && comando.titulo) {
      const date = comando.data || today;
      const { error } = await supabase.from("events").insert([{
        user_id: userId,
        title: comando.titulo,
        date,
        time: comando.hora || "08:00",
        alarm_enabled: false,
        alarm_before: 10,
        alarm_sound: "default",
      }]);
      if (error) throw new AppError(500, `Erro ao criar evento via IA: ${error.message}`);
      return {
        resposta: `✅ Evento criado: "${comando.titulo}" em ${date} às ${comando.hora || "08:00"}`,
        acao: "criado",
      };
    }

    if (comando.acao === "DELETAR" && comando.eventId) {
      const { error } = await supabase.from("events").delete()
        .eq("id", comando.eventId).eq("user_id", userId);
      if (error) throw new AppError(500, `Erro ao deletar evento: ${error.message}`);
      return { resposta: `🗑️ Evento removido com sucesso.`, acao: "deletado" };
    }

    if (comando.acao === "EDITAR") {
      return { resposta: "Edição via IA em desenvolvimento. Edite o evento diretamente na agenda.", acao: "editar" };
    }

    return { resposta: aiResponse, acao: "nenhuma" };
  }
}
