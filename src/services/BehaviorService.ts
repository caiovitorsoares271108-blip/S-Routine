import { supabase } from "../config/supabase";
import { AppError } from "../middlewares/errorHandler";
import { UserContext } from "../types";

// ─── Serviço de Comportamento e Adaptação da IA ───────────────────────────────
// Analisa o histórico do usuário e constrói um contexto rico para a IA se adaptar
export class BehaviorService {

  // Registra comportamento de tarefa
  async recordTaskBehavior(
    userId: string,
    routineId: string,
    taskIndex: number,
    taskTitle: string,
    taskTime: string,
    completed: boolean
  ): Promise<void> {
    const now = new Date();
    const { error } = await supabase.from("task_behaviors").insert([{
      user_id: userId,
      routine_id: routineId,
      task_index: taskIndex,
      task_title: taskTitle,
      task_time: taskTime,
      completed,
      day_of_week: now.getDay(),
    }]);
    if (error) throw new AppError(500, `Erro ao registrar comportamento: ${error.message}`);
  }

  // Constrói contexto rico sobre o usuário para injetar na IA
  async buildUserContext(userId: string): Promise<UserContext> {
    const [userResult, behaviorsResult, eventsResult, messagesResult, insightsResult] =
      await Promise.allSettled([
        supabase.from("users").select("profile,level,goals,wake_time,sleep_time,active_days,ai_persona").eq("id", userId).single(),
        supabase.from("task_behaviors").select("completed,day_of_week,task_title,task_time").eq("user_id", userId).order("created_at", { ascending: false }).limit(100),
        supabase.from("events").select("title,date,time").eq("user_id", userId).gte("date", new Date().toISOString().split("T")[0]).order("date").limit(5),
        supabase.from("mensagens").select("mensagem,resposta").eq("user_id", userId).order("created_at", { ascending: false }).limit(6),
        supabase.from("ai_insights").select("content").eq("user_id", userId).eq("is_read", false).order("generated_at", { ascending: false }).limit(3),
      ]);

    const ctx: UserContext = {};

    if (userResult.status === "fulfilled" && userResult.value.data) {
      const u = userResult.value.data as any;
      ctx.profile = u.profile;
      ctx.level = u.level;
      ctx.goals = u.goals;
      ctx.wake_time = u.wake_time;
      ctx.sleep_time = u.sleep_time;
      ctx.active_days = u.active_days;
      ctx.ai_persona = u.ai_persona;
    }

    if (behaviorsResult.status === "fulfilled" && behaviorsResult.value.data) {
      const behaviors = behaviorsResult.value.data as any[];
      const total = behaviors.length;
      const done = behaviors.filter((b) => b.completed).length;
      const dayCount: Record<number, { done: number; total: number }> = {};
      behaviors.forEach((b) => {
        const d = b.day_of_week ?? 0;
        if (!dayCount[d]) dayCount[d] = { done: 0, total: 0 };
        dayCount[d].total++;
        if (b.completed) dayCount[d].done++;
      });
      let bestDay = -1, bestRate = -1;
      for (const [day, { done: d, total: t }] of Object.entries(dayCount)) {
        const rate = t > 0 ? d / t : 0;
        if (rate > bestRate) { bestRate = rate; bestDay = Number(day); }
      }
      ctx.taskStats = {
        completionRate: total > 0 ? Math.round((done / total) * 100) : 0,
        totalCompleted: done,
        totalMissed: total - done,
        bestDayOfWeek: bestDay >= 0 ? bestDay : undefined,
      };
    }

    if (eventsResult.status === "fulfilled" && eventsResult.value.data) {
      ctx.upcomingEvents = (eventsResult.value.data as any[]).map((e) => ({
        title: e.title,
        date: e.date,
        time: e.time,
      }));
    }

    if (messagesResult.status === "fulfilled" && messagesResult.value.data) {
      const msgs = messagesResult.value.data as any[];
      ctx.recentMessages = msgs.reverse().flatMap((m) => [
        { role: "user", content: m.mensagem },
        { role: "assistant", content: m.resposta },
      ]);
    }

    if (insightsResult.status === "fulfilled" && insightsResult.value.data) {
      ctx.insights = (insightsResult.value.data as any[]).map((i) => i.content);
    }

    return ctx;
  }

  // Atualiza a "persona" adaptativa da IA para o usuário
  async updateAIPersona(userId: string, ctx: UserContext): Promise<void> {
    const persona: Record<string, unknown> = {};
    if (ctx.taskStats) {
      const rate = ctx.taskStats.completionRate;
      if (rate >= 80) persona.tone = "encorajador";
      else if (rate >= 50) persona.tone = "motivador";
      else persona.tone = "gentil_e_paciente";
      persona.completion_rate = rate;
      persona.best_day = ctx.taskStats.bestDayOfWeek;
    }
    if (ctx.level) persona.user_level = ctx.level;

    await supabase.from("users").update({ ai_persona: persona }).eq("id", userId);
  }

  // Gera insights automáticos baseados no comportamento
  async generateInsight(userId: string, ctx: UserContext): Promise<string | null> {
    if (!ctx.taskStats) return null;

    const rate = ctx.taskStats.completionRate;
    let content: string | null = null;

    const days = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

    if (rate >= 90) {
      content = `🏆 Incrível! Você completou ${rate}% das suas tarefas recentes. Você está arrasando!`;
    } else if (rate < 30 && ctx.taskStats.totalMissed > 5) {
      content = `💡 Notei que muitas tarefas ficam incompletas. Que tal simplificar sua rotina por uma semana?`;
    } else if (ctx.taskStats.bestDayOfWeek !== undefined && ctx.taskStats.bestDayOfWeek >= 0) {
      content = `📈 Seu melhor dia é ${days[ctx.taskStats.bestDayOfWeek]}! Tente agendar as tarefas mais importantes para esse dia.`;
    }

    if (content) {
      await supabase.from("ai_insights").insert([{
        user_id: userId,
        type: "behavior_tip",
        content,
      }]);
    }

    return content;
  }
}