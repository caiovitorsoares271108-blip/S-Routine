import { Request, Response, NextFunction } from "express";
import { env } from "../config/env";

// ─── Classe de Erro Operacional (previsível) ──────────────────────────────────
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

// ─── Global Error Handler ─────────────────────────────────────────────────────
export function globalErrorHandler(
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  const isDev = env.NODE_ENV === "development";

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      sucesso: false,
      erro: err.message,
      ...(isDev && { stack: err.stack }),
    });
    return;
  }

  // Erros inesperados (bugs, falhas de lib, etc.)
  console.error("💥 ERRO NÃO TRATADO:", err);

  res.status(500).json({
    sucesso: false,
    erro: "Erro interno do servidor.",
    ...(isDev && { detalhes: err.message, stack: err.stack }),
  });
}

// ─── Handler para rotas não encontradas ──────────────────────────────────────
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    sucesso: false,
    erro: `Rota '${req.originalUrl}' não encontrada.`,
  });
}
