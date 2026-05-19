import { AIProviderFactory } from "../providers/AIProviderFactory";

// ─── Serviço central de chamada à IA com retry e fallback ─────────────────────
export class AIService {
  async call(
    prompt: string,
    systemPrompt = "",
    retries = 2
  ): Promise<string> {
    const providers = AIProviderFactory.getAll();
    if (providers.length === 0) {
      throw new Error("Nenhum provedor de IA disponível.");
    }

    let lastError: Error | null = null;

    for (const provider of providers) {
      for (let attempt = 0; attempt <= retries; attempt++) {
        try {
          const result = await provider.call(prompt, systemPrompt);
          return result;
        } catch (err) {
          lastError = err as Error;
          console.warn(`[AIService] Tentativa ${attempt + 1} falhou com ${provider.name}:`, lastError.message);
          if (attempt < retries) {
            await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
          }
        }
      }
      console.warn(`[AIService] Provedor ${provider.name} esgotado. Tentando próximo...`);
    }

    throw lastError ?? new Error("Todos os provedores de IA falharam.");
  }
}
