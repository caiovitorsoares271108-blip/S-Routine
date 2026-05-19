import { IAIProvider } from "./IAIProvider";
import { TogetherAIProvider } from "./TogetherAIProvider";
import { CohereProvider } from "./CohereProvider";
import { OpenRouterProvider } from "./OpenRouterProvider";

export class AIProviderFactory {
  private static providers: IAIProvider[] = [
    new TogetherAIProvider(),
    new CohereProvider(),
    new OpenRouterProvider(),
  ];

  static getAvailable(): IAIProvider {
    const provider = this.providers.find((p) => p.isAvailable());
    if (!provider) {
      throw new Error(
        "Nenhum provedor de IA configurado. Defina TOGETHER_API_KEY, COHERE_API_KEY ou OPENROUTER_API_KEY no .env"
      );
    }
    return provider;
  }

  static getAll(): IAIProvider[] {
    return this.providers.filter((p) => p.isAvailable());
  }
}
