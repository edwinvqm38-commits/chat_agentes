import type { ProviderId } from "@/lib/types";

export interface LlmMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface CompletionRequest {
  provider: ProviderId;
  model: string;
  temperature: number;
  messages: LlmMessage[];
}

export interface CompletionResult {
  content: string;
  provider: ProviderId;
  model: string;
  inputTokens?: number;
  outputTokens?: number;
}

export class MissingProviderKeyError extends Error {
  constructor(provider: ProviderId) {
    super(`Falta la clave de API para ${provider}. Revisa el archivo .env.local.`);
    this.name = "MissingProviderKeyError";
  }
}

export interface LlmProvider {
  complete(request: CompletionRequest): Promise<CompletionResult>;
}
