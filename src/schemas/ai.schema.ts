import { z } from "zod";

export const AIActionSchema = z.object({
  mensagem: z.string().min(1).max(2000).optional(),
  message:  z.string().min(1).max(2000).optional(),
}).refine((d) => d.mensagem || d.message, { message: "Mensagem obrigatória." });
