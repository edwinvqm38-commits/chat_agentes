export const AGENT_IDS = ["IC", "PM", "RG", "COST", "QA", "DOC", "MOD"] as const;

export type AgentId = (typeof AGENT_IDS)[number];
export type SpecialistAgentId = Exclude<AgentId, "MOD">;
export type ProviderId = "openai" | "openrouter";

export interface AgentConfig {
  id: AgentId;
  name: string;
  shortName: string;
  role: string;
  description: string;
  color: string;
  icon: string;
  active: boolean;
  model: string;
  temperature: number;
  systemPrompt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  role: "user" | "agent" | "moderator";
  content: string;
  createdAt: string;
  agentId?: AgentId;
  metadata?: {
    provider?: ProviderId | "demo";
    model?: string;
    durationMs?: number;
    inputTokens?: number;
    outputTokens?: number;
  };
}

export interface ProjectContext {
  baseContext: string;
  summary: string;
  decisions: string[];
  actionItems: string[];
  risks: string[];
  openQuestions: string[];
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
  context: ProjectContext;
}

export interface AgentPreferences {
  provider: ProviderId;
  agents: AgentConfig[];
}

export interface ConversationStore {
  conversations: Conversation[];
  preferences: AgentPreferences;
}

export interface ChatRequest {
  conversationId?: string;
  message: string;
  context?: Partial<ProjectContext>;
  preferences?: AgentPreferences;
}

export interface ChatResponse {
  conversation: Conversation;
  selectedAgents: SpecialistAgentId[];
  demoMode: boolean;
}

export const EMPTY_CONTEXT: ProjectContext = {
  baseContext: "",
  summary: "",
  decisions: [],
  actionItems: [],
  risks: [],
  openQuestions: [],
};
