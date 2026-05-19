import { Request } from "express";

// ─── Request autenticado ────────────────────────────────────────────────────
export interface AuthenticatedRequest extends Request {
  user: { id: string; email: string };
}

// ─── Contexto do usuário para injetar na IA ─────────────────────────────────
export interface UserContext {
  profile?: string;
  level?: string;
  goals?: string[];
  wake_time?: string;
  sleep_time?: string;
  active_days?: string[];
  ai_persona?: { tone?: string; [key: string]: unknown };
  taskStats?: {
    completionRate: number;
    totalCompleted: number;
    totalMissed: number;
    bestDayOfWeek?: number;
  };
  upcomingEvents?: { title: string; date: string; time: string }[];
  recentMessages?: { role: string; content: string }[];
  insights?: string[];
}

// ─── Comando retornado pela IA (agente de eventos) ──────────────────────────
export interface AIComando {
  acao: "CRIAR" | "EDITAR" | "DELETAR" | "NENHUMA";
  titulo?: string;
  hora?: string;
  data?: string;
  eventId?: string;
}

// ─── Mensagem do chat ───────────────────────────────────────────────────────
export interface Mensagem {
  id: string;
  user_id: string;
  mensagem: string;
  resposta: string;
  sentimento?: string;
  contexto?: Record<string, unknown>;
  created_at: string;
}

// ─── Evento da agenda ───────────────────────────────────────────────────────
export interface Evento {
  id: string;
  user_id: string;
  title: string;
  date: string;
  time: string;
  color?: string;
  alarm_enabled?: boolean;
  alarm_before?: number;
  alarm_sound?: string;
  created_at?: string;
}

// ─── Alarme de rotina ───────────────────────────────────────────────────────
export interface RoutineAlarm {
  id: string;
  user_id: string;
  routine_id: string;
  task_index: number;
  task_title?: string;
  task_time?: string;
  enabled: boolean;
  alarm_before: number;
  alarm_sound: string;
  created_at?: string;
}

// ─── Som de alarme (catálogo) ───────────────────────────────────────────────
export interface AlarmSound {
  id: string;
  name: string;
  key: string;
  is_default?: boolean;
  created_at?: string;
}

// ─── Rotina ─────────────────────────────────────────────────────────────────
export interface Routine {
  id: string;
  user_id: string;
  tasks: RoutineTask[];
  is_active: boolean;
  created_at: string;
}

// ─── Tarefa individual de rotina ────────────────────────────────────────────
export interface RoutineTask {
  e: string;
  l: string;
  t: string;
  c: string;
}

// ─── Tarefa avulsa ──────────────────────────────────────────────────────────
export interface Tarefa {
  id: string;
  user_id: string;
  titulo: string;
  horario: string;
  status: "pendente" | "concluida" | "cancelada";
  created_at?: string;
}
