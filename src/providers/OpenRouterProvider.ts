import axios from "axios";
import { IAIProvider } from "./IAIProvider";
import { env } from "../config/env";

// ─── Estratégia: OpenRouter (Mistral 7B) ──────────────────────────────────────
export class OpenRouterProvider implements IAIProvider {
  readonly name = "openrouter";
  private readonly url = "https://openrouter.ai/api/v1/chat/completions";
  private readonly model = "mistralai/mistral-7b-instruct";

  isAvailable(): boolean {
    return !!env.OPENROUTER_API_KEY;
  }

  async call(prompt: string, systemPrompt = ""): Promise<string> {
    const response = await axios.post(
      this.url,
      {
        model: this.model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
        },
        timeout: 15000,
      }
    );
    return response.data.choices[0].message.content as string;
  }
}
