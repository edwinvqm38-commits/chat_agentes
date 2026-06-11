import { NextResponse } from "next/server";
import { z } from "zod";
import { mergeAgentPreferences } from "@/lib/agents/agents.config";
import { orchestrate } from "@/lib/agents/orchestrator";
import {
  createConversation,
  getConversation,
  getPreferences,
  mergeContext,
  saveConversation,
  savePreferences,
} from "@/lib/memory/conversationStore";
import type { ChatMessage, ChatResponse } from "@/lib/types";
import { cleanText } from "@/lib/utils";

export const runtime = "nodejs";

const requestSchema = z.object({
  conversationId: z.string().uuid().optional(),
  conversation: z.custom<import("@/lib/types").Conversation>().optional(),
  message: z.string().min(1).max(12_000),
  context: z
    .object({
      baseContext: z.string().max(30_000).optional(),
      summary: z.string().max(20_000).optional(),
      decisions: z.array(z.string().max(1_000)).max(50).optional(),
      actionItems: z.array(z.string().max(1_000)).max(50).optional(),
      risks: z.array(z.string().max(1_000)).max(50).optional(),
      openQuestions: z.array(z.string().max(1_000)).max(50).optional(),
    })
    .optional(),
  preferences: z
    .object({
      provider: z.enum(["openai", "openrouter"]),
      agents: z.array(
        z.object({
          id: z.enum(["IC", "PM", "RG", "COST", "QA", "DOC", "MOD"]),
          name: z.string(),
          shortName: z.string(),
          role: z.string(),
          description: z.string(),
          color: z.string(),
          icon: z.string(),
          active: z.boolean(),
          model: z.string().max(200),
          temperature: z.number().min(0).max(1),
          systemPrompt: z.string().max(20_000),
        }),
      ),
    })
    .optional(),
});

export async function POST(request: Request) {
  try {
    const parsed = requestSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Solicitud inválida.", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const input = parsed.data;
    const storedPreferences = await getPreferences();
    const preferences = mergeAgentPreferences(input.preferences || storedPreferences);
    const conversation =
      input.conversation ||
      (input.conversationId && (await getConversation(input.conversationId))) ||
      createConversation(cleanText(input.message, 64) || "Nueva mesa técnica");

    conversation.context = mergeContext(conversation.context, input.context);
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      conversationId: conversation.id,
      role: "user",
      content: cleanText(input.message),
      createdAt: new Date().toISOString(),
    };
    conversation.messages.push(userMessage);

    const result = await orchestrate(
      conversation,
      userMessage.content,
      preferences,
    );
    await saveConversation(conversation);
    await savePreferences(preferences);

    const response: ChatResponse = {
      conversation,
      selectedAgents: result.selectedAgents,
      demoMode: result.demoMode,
    };
    return NextResponse.json(response);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "No se pudo procesar la conversación.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
