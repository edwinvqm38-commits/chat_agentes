import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { DEFAULT_PREFERENCES, mergeAgentPreferences } from "@/lib/agents/agents.config";
import {
  EMPTY_CONTEXT,
  type Conversation,
  type ConversationStore,
  type ProjectContext,
} from "@/lib/types";
import { uniqueStrings } from "@/lib/utils";

const dataDirectory =
  process.env.DATA_DIR ||
  (process.env.VERCEL ? path.join("/tmp", "oficina-tecnica-ia") : path.join(process.cwd(), ".data"));
const storePath = path.join(dataDirectory, "store.json");

const initialStore: ConversationStore = {
  conversations: [],
  preferences: DEFAULT_PREFERENCES,
};

async function readStore(): Promise<ConversationStore> {
  try {
    const raw = await readFile(storePath, "utf8");
    const parsed = JSON.parse(raw) as ConversationStore;
    return {
      conversations: parsed.conversations || [],
      preferences: mergeAgentPreferences(parsed.preferences),
    };
  } catch {
    await mkdir(dataDirectory, { recursive: true });
    await writeFile(storePath, JSON.stringify(initialStore, null, 2), "utf8");
    return structuredClone(initialStore);
  }
}

async function writeStore(store: ConversationStore) {
  await mkdir(dataDirectory, { recursive: true });
  await writeFile(storePath, JSON.stringify(store, null, 2), "utf8");
}

export function createConversation(title = "Nueva mesa técnica"): Conversation {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    title,
    createdAt: now,
    updatedAt: now,
    messages: [],
    context: structuredClone(EMPTY_CONTEXT),
  };
}

export async function listConversations() {
  const store = await readStore();
  return store.conversations.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getConversation(id: string) {
  const store = await readStore();
  return store.conversations.find((conversation) => conversation.id === id);
}

export async function saveConversation(conversation: Conversation) {
  const store = await readStore();
  const index = store.conversations.findIndex((item) => item.id === conversation.id);
  conversation.updatedAt = new Date().toISOString();
  if (index >= 0) store.conversations[index] = conversation;
  else store.conversations.push(conversation);
  await writeStore(store);
  return conversation;
}

export async function getPreferences() {
  return (await readStore()).preferences;
}

export async function savePreferences(preferences: ConversationStore["preferences"]) {
  const store = await readStore();
  store.preferences = mergeAgentPreferences(preferences);
  await writeStore(store);
  return store.preferences;
}

export function mergeContext(
  current: ProjectContext,
  incoming?: Partial<ProjectContext>,
): ProjectContext {
  if (!incoming) return current;
  return {
    baseContext: incoming.baseContext ?? current.baseContext,
    summary: incoming.summary ?? current.summary,
    decisions: uniqueStrings(incoming.decisions ?? current.decisions),
    actionItems: uniqueStrings(incoming.actionItems ?? current.actionItems),
    risks: uniqueStrings(incoming.risks ?? current.risks),
    openQuestions: uniqueStrings(incoming.openQuestions ?? current.openQuestions),
  };
}
