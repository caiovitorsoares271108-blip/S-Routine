import dotenv from "dotenv";
dotenv.config();

function requireEnv(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;
  if (!value) throw new Error(`Variável de ambiente obrigatória não definida: ${key}`);
  return value;
}

function optional(key: string, fallback = ""): string {
  return process.env[key] ?? fallback;
}

export const env = {
  // Servidor
  PORT:            optional("PORT", "3001"),
  NODE_ENV:        optional("NODE_ENV", "development"),

  // Supabase
  SUPABASE_URL:    requireEnv("SUPABASE_URL"),
  SUPABASE_KEY:    requireEnv("SUPABASE_SERVICE_KEY", process.env["SUPABASE_KEY"] ?? ""),

  // JWT
  JWT_SECRET:      requireEnv("JWT_SECRET", "super-secret-dev-key-change-in-prod"),
  JWT_EXPIRES_IN:  optional("JWT_EXPIRES_IN", "7d"),

  // Provedores de IA (pelo menos um deve estar configurado)
  TOGETHER_API_KEY:   optional("TOGETHER_API_KEY"),
  COHERE_API_KEY:     optional("COHERE_API_KEY"),
  OPENROUTER_API_KEY: optional("OPENROUTER_API_KEY"),

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: optional("RATE_LIMIT_WINDOW_MS", "900000"),
  RATE_LIMIT_MAX:       optional("RATE_LIMIT_MAX", "100"),

  // Frontend (para CORS)
  FRONTEND_URL: optional("FRONTEND_URL", "http://localhost:5173"),
} as const;