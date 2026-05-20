import rateLimit from "express-rate-limit";
import { env } from "../config/env";

// ─── Rate Limiter Geral ───────────────────────────────────────────────────────
export const generalLimiter = rateLimit({
  windowMs: parseInt(env.RATE_LIMIT_WINDOW_MS),
  max: parseInt(env.RATE_LIMIT_MAX),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    sucesso: false,
    erro: "Muitas requisições. Tente novamente em alguns minutos.",
  },
});

// ─── Rate Limiter Estrito para Rotas de IA (mais custosas) ───────────────────
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    sucesso: false,
    erro: "Limite de chamadas de IA atingido. Aguarde 1 minuto.",
  },
});
