import { demoAgentResponse, demoModeratorResponse } from "@/lib/llm/demoProvider";
import { OpenAICompatibleProvider } from "@/lib/llm/openaiCompatible";
import { MissingProviderKeyError, type LlmMessage } from "@/lib/llm/provider";
import type {
  AgentConfig,
  AgentPreferences,
  ChatMessage,
  Conversation,
  SpecialistAgentId,
} from "@/lib/types";
import { uniqueStrings } from "@/lib/utils";
import { RESPONSE_FORMAT } from "./prompts";
import { routeToAgents, shouldUseModerator } from "./router";

const llm = new OpenAICompatibleProvider();

function formatContext(conversation: Conversation) {
  const { context } = conversation;
  const recent = conversation.messages
    .slice(-12)
    .map((message) => `${message.agentId ? `@${message.agentId}` : "USUARIO"}: ${message.content}`)
    .join("\n\n");
  return `
CONTEXTO BASE DEL PROYECTO:
${context.baseContext || "No definido."}

RESUMEN ACUMULADO:
${context.summary || "Sin resumen previo."}

DECISIONES: ${context.decisions.join(" | ") || "Ninguna registrada."}
PENDIENTES: ${context.actionItems.join(" | ") || "Ninguno registrado."}
RIESGOS: ${context.risks.join(" | ") || "Ninguno registrado."}
CONSULTAS ABIERTAS: ${context.openQuestions.join(" | ") || "Ninguna registrada."}

HISTORIAL RECIENTE:
${recent || "Sin mensajes previos."}
  `.trim();
}

async function runAgent(
  agent: AgentConfig,
  preferences: AgentPreferences,
  conversation: Conversation,
  userMessage: string,
) {
  const startedAt = Date.now();
  const messages: LlmMessage[] = [
    {
      role: "system",
      content: `${agent.systemPrompt}\n\nPOLÍTICA ACTUAL DE RESPUESTA:\n${RESPONSE_FORMAT}`,
    },
    {
      role: "user",
      content: `${formatContext(conversation)}\n\nCONSULTA ACTUAL:\n${userMessage}`,
    },
  ];

  try {
    const result = await llm.complete({
      provider: preferences.provider,
      model: agent.model,
      temperature: agent.temperature,
      messages,
    });
    return {
      content: result.content,
      demo: false,
      metadata: {
        provider: result.provider,
        model: result.model,
        durationMs: Date.now() - startedAt,
        inputTokens: result.inputTokens,
        outputTokens: result.outputTokens,
      },
    };
  } catch (error) {
    const demoEnabled = process.env.ENABLE_DEMO_MODE !== "false";
    if (!(error instanceof MissingProviderKeyError) || !demoEnabled) throw error;
    return {
      content: demoAgentResponse(agent.id, userMessage),
      demo: true,
      metadata: {
        provider: "demo" as const,
        model: "demo-local",
        durationMs: Date.now() - startedAt,
      },
    };
  }
}

function bulletsFromSection(content: string, heading: string) {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = content.match(new RegExp(`## ${escaped}\\s*([\\s\\S]*?)(?=\\n## |$)`, "i"));
  if (!match) return [];
  return match[1]
    .split("\n")
    .map((line) => line.replace(/^[-*\d.)\s]+/, "").trim())
    .filter((line) => line.length > 8)
    .slice(0, 6);
}

function updateContextFromSynthesis(conversation: Conversation, synthesis: string) {
  conversation.context.summary = bulletsFromSection(synthesis, "Resumen ejecutivo").join(" ");
  conversation.context.actionItems = uniqueStrings([
    ...conversation.context.actionItems,
    ...bulletsFromSection(synthesis, "Acciones recomendadas"),
  ]);
  conversation.context.risks = uniqueStrings([
    ...conversation.context.risks,
    ...bulletsFromSection(synthesis, "Riesgos principales"),
  ]);
  conversation.context.openQuestions = uniqueStrings([
    ...conversation.context.openQuestions,
    ...bulletsFromSection(synthesis, "Consultas formales sugeridas"),
  ]);
}

async function runGeneralConversation(
  conversation: Conversation,
  userMessage: string,
  preferences: AgentPreferences,
) {
  const moderator = preferences.agents.find((agent) => agent.id === "MOD");
  if (!moderator) {
    throw new Error("No se encontró el agente moderador.");
  }

  const startedAt = Date.now();
  let content: string;
  let demoMode = false;
  let metadata: ChatMessage["metadata"];

  try {
    const result = await llm.complete({
      provider: preferences.provider,
      model: moderator.model,
      temperature: Math.max(0.35, moderator.temperature),
      messages: [
        {
          role: "system",
          content: `Eres el anfitrión de Oficina Técnica IA.
Responde en español de forma natural, amable y breve.
Si el usuario saluda, saluda y pregunta en qué proyecto o tema necesita apoyo.
Si pregunta qué puedes hacer, explica en pocas líneas que puedes convocar agentes de ingeniería, gestión, riesgos, costos, calidad documental y entregables.
No uses encabezados, listas técnicas, matrices, riesgos, recomendaciones formales ni síntesis consolidada salvo que el usuario plantee una consulta técnica concreta.
No inventes información del proyecto.`,
        },
        {
          role: "user",
          content: `${formatContext(conversation)}\n\nMENSAJE ACTUAL:\n${userMessage}`,
        },
      ],
    });
    content = result.content;
    metadata = {
      provider: result.provider,
      model: result.model,
      durationMs: Date.now() - startedAt,
      inputTokens: result.inputTokens,
      outputTokens: result.outputTokens,
    };
  } catch (error) {
    const demoEnabled = process.env.ENABLE_DEMO_MODE !== "false";
    if (!(error instanceof MissingProviderKeyError) || !demoEnabled) throw error;
    demoMode = true;
    content =
      "Hola, sí, aquí estoy. Cuéntame qué proyecto o tema necesitas revisar y convocaré a los especialistas adecuados.";
    metadata = {
      provider: "demo",
      model: "demo-local",
      durationMs: Date.now() - startedAt,
    };
  }

  conversation.messages.push({
    id: crypto.randomUUID(),
    conversationId: conversation.id,
    role: "agent",
    agentId: "MOD",
    content,
    createdAt: new Date().toISOString(),
    metadata,
  });

  return { selectedAgents: [] as SpecialistAgentId[], demoMode };
}

export async function orchestrate(
  conversation: Conversation,
  userMessage: string,
  preferences: AgentPreferences,
) {
  const selectedAgents = routeToAgents(userMessage, preferences.agents);
  if (!selectedAgents.length) {
    return runGeneralConversation(conversation, userMessage, preferences);
  }

  let demoMode = false;
  const specialistMessages: ChatMessage[] = [];

  for (const agentId of selectedAgents) {
    const agent = preferences.agents.find((item) => item.id === agentId);
    if (!agent) continue;
    const response = await runAgent(agent, preferences, conversation, userMessage);
    demoMode ||= response.demo;
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      conversationId: conversation.id,
      role: "agent",
      agentId,
      content: response.content,
      createdAt: new Date().toISOString(),
      metadata: response.metadata,
    };
    specialistMessages.push(message);
    conversation.messages.push(message);
  }

  const moderator = preferences.agents.find((agent) => agent.id === "MOD" && agent.active);
  const needsModerator = shouldUseModerator(userMessage, selectedAgents);
  if (moderator && needsModerator) {
    const specialistTranscript = specialistMessages
      .map((message) => `@${message.agentId}\n${message.content}`)
      .join("\n\n---\n\n");
    const startedAt = Date.now();
    let synthesis: string;
    let metadata: ChatMessage["metadata"];
    try {
      const result = await llm.complete({
        provider: preferences.provider,
        model: moderator.model,
        temperature: moderator.temperature,
        messages: [
          { role: "system", content: moderator.systemPrompt },
          {
            role: "user",
            content: `${formatContext(conversation)}\n\nCONSULTA:\n${userMessage}\n\nRESPUESTAS DE ESPECIALISTAS:\n${specialistTranscript}`,
          },
        ],
      });
      synthesis = result.content;
      metadata = {
        provider: result.provider,
        model: result.model,
        durationMs: Date.now() - startedAt,
        inputTokens: result.inputTokens,
        outputTokens: result.outputTokens,
      };
    } catch (error) {
      const demoEnabled = process.env.ENABLE_DEMO_MODE !== "false";
      if (!(error instanceof MissingProviderKeyError) || !demoEnabled) throw error;
      demoMode = true;
      synthesis = demoModeratorResponse(selectedAgents, userMessage);
      metadata = {
        provider: "demo",
        model: "demo-local",
        durationMs: Date.now() - startedAt,
      };
    }
    conversation.messages.push({
      id: crypto.randomUUID(),
      conversationId: conversation.id,
      role: "moderator",
      agentId: "MOD",
      content: synthesis,
      createdAt: new Date().toISOString(),
      metadata,
    });
    updateContextFromSynthesis(conversation, synthesis);
  }

  return { selectedAgents: selectedAgents as SpecialistAgentId[], demoMode };
}
