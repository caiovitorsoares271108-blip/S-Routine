import { supabase } from "../config/supabase";
import { AIService } from "./AIService";
import { BehaviorService } from "./BehaviorService";
import { AppError } from "../middlewares/errorHandler";
import { Mensagem } from "../types";

const aiService = new AIService();
const behaviorService = new BehaviorService();

// ─── Prompt do sistema adaptativo — gerado com base no perfil do usuário ───────
function buildSystemPrompt(ctx: ReturnType<BehaviorService["buildUserContext"]> extends Promise<infer T> ? T : never): string {
  const dayNames = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  const now = new Date();
  const hour = now.getHours();
  const timeOfDay = hour < 12 ? "manhã" : hour < 18 ? "tarde" : "noite";

  let persona = "prestativo";
  if (ctx.ai_persona?.tone === "encorajador") persona = "muito encorajador e celebra cada conquista";
  else if (ctx.ai_persona?.tone === "motivador") persona = "motivador e foca no progresso";
  else if (ctx.ai_persona?.tone === "gentil_e_paciente") persona = "gentil, paciente e compreensivo";

  const lines: string[] = [
    `Você é o assistente pessoal do S-Routine, um app de rotina e produtividade.`,
    `Seja ${persona}, conciso e fale em português brasileiro.`,
    `Horário atual: ${now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })} (${timeOfDay}).`,
  ];

  if (ctx.profile) lines.push(`Perfil do usuário: ${ctx.profile}.`);
  if (ctx.level) lines.push(`Nível de disciplina: ${ctx.level}.`);
  if (ctx.goals?.length) lines.push(`Objetivos: ${ctx.goals.join(", ")}.`);
  if (ctx.wake_time) lines.push(`Horário de acordar: ${ctx.wake_time}. Dormir: ${ctx.sleep_time}.`);

  if (ctx.taskStats) {
    const { completionRate, totalCompleted, totalMissed, bestDayOfWeek } = ctx.taskStats;
    lines.push(`Estatísticas: ${completionRate}% de conclusão (${totalCompleted} feitas, ${totalMissed} perdidas).`);
    if (bestDayOfWeek !== undefined && bestDayOfWeek >= 0) {
      lines.push(`Melhor dia do usuário: ${dayNames[bestDayOfWeek]}.`);
    }
  }

  if (ctx.upcomingEvents?.length) {
    const evts = ctx.upcomingEvents.map((e) => `"${e.title}" em ${e.date} às ${e.time}`).join("; ");
    lines.push(`Próximos eventos: ${evts}.`);
  }

  if (ctx.insights?.length) {
    lines.push(`Insights recentes: ${ctx.insights.join(" | ")}`);
  }

  lines.push(`Responda sempre em português. Seja breve (máximo 3 parágrafos). Não repita informações desnecessárias.`);

  return lines.join("\n");
}

export class ChatService {
  async sendMessage(userId: string, mensagem: string): Promise<string> {
    // 1. Busca contexto do usuário para adaptar a resposta
    const ctx = await behaviorService.buildUserContext(userId);

    // 2. Monta histórico recente para dar memória ao chatbot
    const history = ctx.recentMessages ?? [];
    const historyText = history.length > 0
      ? "\n\nConversa recente:\n" + history.map((m) => `${m.role === "user" ? "Usuário" : "IA"}: ${m.content}`).join("\n")
      : "";

    const systemPrompt = buildSystemPrompt(ctx);
    const fullPrompt = `${historyText}\n\nUsuário agora diz: ${mensagem}`;

    // 3. Chama a IA com contexto rico
    const resposta = await aiService.call(fullPrompt, systemPrompt);

    // 4. Detecta sentimento simples
    const sentimento = this.detectSentimento(mensagem);

    // 5. Salva no banco
    const { error } = await supabase.from("mensagens").insert([{
      user_id: userId,
      mensagem,
      resposta,
      sentimento,
      contexto: { profile: ctx.profile, level: ctx.level, taskStats: ctx.taskStats },
    }]);
    if (error) throw new AppError(500, `Erro ao salvar mensagem: ${error.message}`);

    // 6. Atualiza persona de forma assíncrona (não bloqueia resposta)
    behaviorService.updateAIPersona(userId, ctx).catch(console.error);

    return resposta;
  }

  async getHistory(userId: string): Promise<Mensagem[]> {
    const { data, error } = await supabase
      .from("mensagens")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true })
      .limit(50);

    if (error) throw new AppError(500, `Erro ao buscar histórico: ${error.message}`);
    return data as Mensagem[];
  }

  private detectSentimento(texto: string): string {
    const lower = texto.toLowerCase();
    const pos = ["ótimo", "incrível", "consegui", "fiz", "completei", "feliz", "animado", "perfeito", "mandei bem"];
    const neg = ["difícil", "cansado", "não consegui", "falhei", "estressado", "ansioso", "impossível", "odeio"];
    if (pos.some((w) => lower.includes(w))) return "positivo";
    if (neg.some((w) => lower.includes(w))) return "negativo";
    return "neutro";
  }
}