import axios from "axios";
import { IAIProvider } from "./IAIProvider";
import { env } from "../config/env";

// ─── Estratégia: Cohere (Command R) ──────────────────────────────────────────
export class CohereProvider implements IAIProvider {
  readonly name = "cohere";
  private readonly url = "https://api.cohere.com/v2/chat";
  private readonly model = "command-r";

  isAvailable(): boolean {
    return !!env.COHERE_API_KEY;
  }

  async call(prompt: string, systemPrompt = ""): Promise<string> {
    const messages: { role: string; content: string }[] = [];

    if (systemPrompt) {
      messages.push({ role: "system", content: systemPrompt });
    }
    messages.push({ role: "user", content: prompt });

    const response = await axios.post(
      this.url,
      { model: this.model, messages },
      {
        headers: {
          Authorization: `Bearer ${env.COHERE_API_KEY}`,
          "Content-Type": "application/json",
        },
        timeout: 15000,
      }
    );

    return response.data.message.content[0].text as string;
  }
}
