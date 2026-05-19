import { z } from "zod";

// Aceita tanto "message" (vindo do frontend) quanto "mensagem" (interno)
export const ChatMessageSchema = z.object({
  message:  z.string().min(1).max(4000).optional(),
  mensagem: z.string().min(1).max(4000).optional(),
}).refine((d) => d.message || d.mensagem, {
  message: "O campo 'message' ou 'mensagem' é obrigatório.",
});
