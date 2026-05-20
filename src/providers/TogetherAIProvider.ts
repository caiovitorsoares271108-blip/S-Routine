import axios from "axios";
import { IAIProvider } from "./IAIProvider";
import { env } from "../config/env";

// ─── Estratégia: Together AI (Mixtral 8x7B) ──────────────────────────────────
export class TogetherAIProvider implements IAIProvider {
  readonly name = "together-ai";
  private readonly url = "https://api.together.xyz/v1/chat/completions";
  private readonly model = "mistralai/Mixtral-8x7B-Instruct-v0.1";

  isAvailable(): boolean {
    return !!env.TOGETHER_API_KEY;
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
        temperature: 0.7,
        max_tokens: 1024,
      },
      {
        headers: {
          Authorization: `Bearer ${env.TOGETHER_API_KEY}`,
          "Content-Type": "application/json",
        },
        timeout: 20000,
      }
    );
    return response.data.choices[0].message.content as string;
  }
}
