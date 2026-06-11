import { NextResponse } from "next/server";
import { z } from "zod";
import { mergeAgentPreferences } from "@/lib/agents/agents.config";
import {
  createConversation,
  getPreferences,
  listConversations,
  saveConversation,
  savePreferences,
} from "@/lib/memory/conversationStore";
import type { AgentConfig, Conversation } from "@/lib/types";

export const runtime = "nodejs";

export async function GET() {
  const [conversations, preferences] = await Promise.all([
    listConversations(),
    getPreferences(),
  ]);
  return NextResponse.json({ conversations, preferences });
}

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create"),
    title: z.string().max(100).optional(),
  }),
  z.object({
    action: z.literal("saveConversation"),
    conversation: z.custom<Conversation>(),
  }),
  z.object({
    action: z.literal("savePreferences"),
    preferences: z.object({
      provider: z.enum(["openai", "openrouter"]),
      agents: z.custom<AgentConfig[]>(),
    }),
  }),
]);

export async function POST(request: Request) {
  try {
    const parsed = actionSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Acción inválida." }, { status: 400 });
    }

    if (parsed.data.action === "create") {
      return NextResponse.json(
        await saveConversation(createConversation(parsed.data.title)),
      );
    }
    if (parsed.data.action === "saveConversation") {
      return NextResponse.json(await saveConversation(parsed.data.conversation));
    }
    return NextResponse.json(
      await savePreferences(mergeAgentPreferences(parsed.data.preferences)),
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "No se pudo guardar." },
      { status: 500 },
    );
  }
}
