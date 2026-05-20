import { createClient } from "@supabase/supabase-js";
import { env } from "./env";

// Singleton com service key (acesso total — backend only)
export const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_KEY, {
  auth: { persistSession: false },
});