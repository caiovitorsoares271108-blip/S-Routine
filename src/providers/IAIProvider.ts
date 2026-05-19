// ─── Interface do Strategy Pattern para Provedores de IA ─────────────────────
export interface IAIProvider {
  readonly name: string;
  isAvailable(): boolean;
  call(prompt: string, systemPrompt?: string): Promise<string>;
}
