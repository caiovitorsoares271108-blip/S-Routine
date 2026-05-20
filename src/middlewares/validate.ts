import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";

// ─── Middleware de Validação de Schema com Zod ────────────────────────────────
export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const formatted = result.error.flatten().fieldErrors;
      res.status(400).json({
        sucesso: false,
        erro: "Dados de entrada inválidos.",
        detalhes: formatted,
      });
      return;
    }

    req.body = result.data; // substitui pelo dado validado e parseado
    next();
  };
}
