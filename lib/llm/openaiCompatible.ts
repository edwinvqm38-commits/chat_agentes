import {
  type CompletionRequest,
  type CompletionResult,
  type LlmProvider,
  MissingProviderKeyError,
} from "./provider";

interface ChatCompletionPayload {
  choices?: Array<{ message?: { content?: string } }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
  };
  error?: { message?: string };
}

function providerSettings(provider: CompletionRequest["provider"]) {
  if (provider === "openrouter") {
    return {
      apiKey: process.env.OPENROUTER_API_KEY,
      baseUrl: process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1",
      headers: {
        "HTTP-Referer": process.env.APP_URL || "http://localhost:3000",
        "X-Title": "Oficina Técnica IA",
      } satisfies Record<string, string>,
    };
  }
  return {
    apiKey: process.env.OPENAI_API_KEY,
    baseUrl: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
    headers: {} as Record<string, string>,
  };
}

export class OpenAICompatibleProvider implements LlmProvider {
  async complete(request: CompletionRequest): Promise<CompletionResult> {
    const settings = providerSettings(request.provider);
    if (!settings.apiKey) throw new MissingProviderKeyError(request.provider);

    const response = await fetch(`${settings.baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${settings.apiKey}`,
        ...settings.headers,
      },
      body: JSON.stringify({
        model: request.model,
        temperature: request.temperature,
        messages: request.messages,
      }),
      signal: AbortSignal.timeout(90_000),
    });

    const payload = (await response.json()) as ChatCompletionPayload;
    if (!response.ok) {
      throw new Error(payload.error?.message || `El proveedor respondió HTTP ${response.status}.`);
    }

    const content = payload.choices?.[0]?.message?.content?.trim();
    if (!content) throw new Error("El proveedor no devolvió contenido.");

    return {
      content,
      provider: request.provider,
      model: request.model,
      inputTokens: payload.usage?.prompt_tokens,
      outputTokens: payload.usage?.completion_tokens,
    };
  }
}
