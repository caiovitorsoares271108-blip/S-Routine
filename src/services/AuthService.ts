import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import { supabase } from "../config/supabase";
import { AppError } from "../middlewares/errorHandler";
import { env } from "../config/env";

export class AuthService {
  async register(email: string, password: string): Promise<{ token: string; userId: string }> {
    // Verifica duplicata
    const { data: existing } = await supabase
      .from("users").select("id").eq("email", email).maybeSingle();
    if (existing) throw new AppError(409, "Este e-mail já está em uso.");

    const hash = await bcrypt.hash(password, 12);
    const { data, error } = await supabase
      .from("users")
      .insert([{ email, password_hash: hash }])
      .select("id, email")
      .single();

    if (error) throw new AppError(500, `Erro ao criar conta: ${error.message}`);

    const opts: SignOptions = { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] };
    const token = jwt.sign({ id: data.id, email: data.email }, env.JWT_SECRET, opts);

    return { token, userId: data.id };
  }

  async login(email: string, password: string): Promise<{ token: string; userId: string }> {
    const { data: user, error } = await supabase
      .from("users").select("id, email, password_hash").eq("email", email).maybeSingle();

    if (error || !user) throw new AppError(401, "E-mail ou senha incorretos.");

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) throw new AppError(401, "E-mail ou senha incorretos.");

    const loginOpts: SignOptions = { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] };
    const token = jwt.sign({ id: user.id, email: user.email }, env.JWT_SECRET, loginOpts);

    return { token, userId: user.id };
  }

  async updateProfile(userId: string, profile: Partial<{
    name: string; profile: string; wake_time: string; sleep_time: string;
    active_days: string[]; goals: string[]; level: string;
  }>): Promise<void> {
    const { error } = await supabase.from("users").update(profile).eq("id", userId);
    if (error) throw new AppError(500, `Erro ao atualizar perfil: ${error.message}`);
  }

  async getProfile(userId: string) {
    const { data, error } = await supabase
      .from("users")
      .select("id, email, name, profile, wake_time, sleep_time, active_days, goals, level, ai_persona, created_at")
      .eq("id", userId).single();
    if (error) throw new AppError(404, "Usuário não encontrado.");
    return data;
  }
}