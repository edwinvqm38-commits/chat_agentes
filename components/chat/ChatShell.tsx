"use client";

import {
  Bot,
  Download,
  Menu,
  PanelRight,
  Settings2,
  Sparkles,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { DEFAULT_PREFERENCES } from "@/lib/agents/agents.config";
import type {
  AgentPreferences,
  ChatResponse,
  Conversation,
  ProjectContext,
} from "@/lib/types";
import { conversationToMarkdown } from "@/lib/utils/markdown";
import { Button } from "@/components/ui/Button";
import { AgentSettingsPanel } from "./AgentSettingsPanel";
import { AgentSidebar } from "./AgentSidebar";
import { Composer } from "./Composer";
import { ContextPanel } from "./ContextPanel";
import { MessageList } from "./MessageList";

type Panel = "context" | "settings" | null;

export function ChatShell() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [conversation, setConversation] = useState<Conversation>();
  const [preferences, setPreferences] =
    useState<AgentPreferences>(DEFAULT_PREFERENCES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [demoMode, setDemoMode] = useState(false);
  const [selectedAgents, setSelectedAgents] = useState<string[]>([]);
  const [panel, setPanel] = useState<Panel>("context");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const upsertConversation = useCallback((updated: Conversation) => {
    setConversation(updated);
    setConversations((current) => [
      updated,
      ...current.filter((item) => item.id !== updated.id),
    ]);
  }, []);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/conversations");
        const data = (await response.json()) as {
          conversations: Conversation[];
          preferences: AgentPreferences;
        };
        setConversations(data.conversations);
        setPreferences(data.preferences);
        setConversation(data.conversations[0]);
      } catch {
        setError("No se pudo cargar el espacio de trabajo.");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  const createConversation = async () => {
    setError("");
    const response = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create" }),
    });
    const created = (await response.json()) as Conversation;
    upsertConversation(created);
    setSidebarOpen(false);
  };

  const sendMessage = async (message: string) => {
    setLoading(true);
    setError("");
    setSelectedAgents([]);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: conversation?.id,
          conversation,
          message,
          context: conversation?.context,
          preferences,
        }),
      });
      const data = (await response.json()) as ChatResponse & { error?: string };
      if (!response.ok) throw new Error(data.error || "No se pudo procesar el mensaje.");
      setSelectedAgents(data.selectedAgents);
      setDemoMode(data.demoMode);
      upsertConversation(data.conversation);
    } catch (sendError) {
      setError(
        sendError instanceof Error
          ? sendError.message
          : "No se pudo procesar el mensaje.",
      );
    } finally {
      setLoading(false);
    }
  };

  const saveConversation = async () => {
    if (!conversation) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "saveConversation", conversation }),
      });
      if (!response.ok) throw new Error("No se pudo guardar el contexto.");
      upsertConversation((await response.json()) as Conversation);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Error al guardar.");
    } finally {
      setSaving(false);
    }
  };

  const saveAgentPreferences = async () => {
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "savePreferences", preferences }),
      });
      if (!response.ok) throw new Error("No se pudo guardar la configuración.");
      setPreferences((await response.json()) as AgentPreferences);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Error al guardar.");
    } finally {
      setSaving(false);
    }
  };

  const updateContext = (context: ProjectContext) => {
    if (conversation) setConversation({ ...conversation, context });
  };

  const exportMarkdown = () => {
    if (!conversation) return;
    const blob = new Blob([conversationToMarkdown(conversation)], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${conversation.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "conversacion"}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="relative flex h-dvh overflow-hidden bg-[#080d16] text-slate-200">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_48%_-10%,rgba(52,211,153,.07),transparent_28%),radial-gradient(circle_at_85%_20%,rgba(34,211,238,.04),transparent_24%)]" />
      {sidebarOpen && (
        <button
          className="absolute inset-0 z-20 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Cerrar menú"
        />
      )}
      <AgentSidebar
        agents={preferences.agents}
        conversations={conversations}
        currentId={conversation?.id}
        onSelectConversation={(selected) => {
          setConversation(selected);
          setSidebarOpen(false);
        }}
        onNewConversation={() => void createConversation()}
        mobileOpen={sidebarOpen}
      />

      <section className="relative flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-white/[.07] bg-[#0b111d]/75 px-3 backdrop-blur-xl md:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="size-4" />
            </Button>
            <div className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/[.08] bg-white/[.035] text-cyan-300">
              <Bot className="size-4" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-slate-100">
                {conversation?.title || "Nueva mesa técnica"}
              </h2>
              <p className="flex items-center gap-1.5 text-[10px] text-slate-600">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                Contexto compartido
                {demoMode && <span className="text-amber-400">· modo demo</span>}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              className="hidden md:flex"
              onClick={() =>
                void sendMessage(
                  "Genera una lista ejecutiva de acciones siguientes basada en la conversación, con responsable sugerido, prioridad, dependencia y evidencia de cierre.",
                )
              }
              disabled={loading || !conversation?.messages.length}
            >
              <Sparkles className="size-3.5 text-cyan-300" />
              Generar acciones
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={exportMarkdown}
              disabled={!conversation?.messages.length}
              title="Exportar Markdown"
            >
              <Download className="size-4" />
            </Button>
            <Button
              variant={panel === "context" ? "secondary" : "ghost"}
              size="icon"
              onClick={() => setPanel(panel === "context" ? null : "context")}
              title="Contexto"
            >
              <PanelRight className="size-4" />
            </Button>
            <Button
              variant={panel === "settings" ? "secondary" : "ghost"}
              size="icon"
              onClick={() => setPanel(panel === "settings" ? null : "settings")}
              title="Configuración"
            >
              <Settings2 className="size-4" />
            </Button>
          </div>
        </header>

        {error && (
          <div className="border-b border-red-400/10 bg-red-400/[.06] px-5 py-2 text-center text-xs text-red-300">
            {error}
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <MessageList
            messages={conversation?.messages || []}
            agents={preferences.agents}
            loading={loading}
            selectedAgents={selectedAgents}
          />
        </div>
        <Composer onSend={(message) => void sendMessage(message)} loading={loading} />
      </section>

      {panel === "context" && (
        <ContextPanel
          conversation={conversation}
          onChange={updateContext}
          onSave={() => void saveConversation()}
          onClose={() => setPanel(null)}
          saving={saving}
        />
      )}
      {panel === "settings" && (
        <AgentSettingsPanel
          preferences={preferences}
          onChange={setPreferences}
          onSave={() => void saveAgentPreferences()}
          onClose={() => setPanel(null)}
          saving={saving}
        />
      )}
    </main>
  );
}
