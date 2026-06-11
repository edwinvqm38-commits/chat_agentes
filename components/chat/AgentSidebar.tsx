"use client";

import { Bot, ChevronDown, Plus, Radio, Search } from "lucide-react";
import type { AgentConfig, Conversation } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { AgentAvatar } from "./AgentAvatar";

export function AgentSidebar({
  agents,
  conversations,
  currentId,
  onSelectConversation,
  onNewConversation,
  mobileOpen,
}: {
  agents: AgentConfig[];
  conversations: Conversation[];
  currentId?: string;
  onSelectConversation: (conversation: Conversation) => void;
  onNewConversation: () => void;
  mobileOpen: boolean;
}) {
  return (
    <aside
      className={cn(
        "absolute inset-y-0 left-0 z-30 flex w-[286px] flex-col border-r border-white/[.07] bg-[#0a101c]/95 backdrop-blur-xl transition-transform lg:static lg:translate-x-0",
        mobileOpen ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <div className="flex h-16 items-center gap-3 border-b border-white/[.07] px-5">
        <div className="grid size-9 place-items-center rounded-xl bg-cyan-300 text-slate-950">
          <Bot className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-wide text-white">
            OFICINA TÉCNICA IA
          </p>
          <p className="text-[10px] font-semibold tracking-[.18em] text-cyan-300/70">
            MESA MULTIAGENTE
          </p>
        </div>
      </div>

      <div className="p-4">
        <Button className="w-full justify-between" onClick={onNewConversation}>
          <span className="flex items-center gap-2">
            <Plus className="size-4 text-cyan-300" />
            Nueva conversación
          </span>
          <span className="rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-slate-500">
            N
          </span>
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3">
        <div className="mb-3 flex items-center justify-between px-2">
          <p className="text-[10px] font-bold tracking-[.18em] text-slate-500">AGENTES ACTIVOS</p>
          <span className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
            {agents.filter((agent) => agent.active).length} online
          </span>
        </div>
        <div className="space-y-1">
          {agents.map((agent) => (
            <div
              key={agent.id}
              className={cn(
                "group flex items-center gap-3 rounded-xl border border-transparent px-2.5 py-2 transition",
                agent.active ? "hover:border-white/[.06] hover:bg-white/[.035]" : "opacity-45",
              )}
            >
              <div className="relative">
                <AgentAvatar agent={agent} size="sm" />
                <span
                  className={cn(
                    "absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-[#0a101c]",
                    agent.active ? "bg-emerald-400" : "bg-slate-600",
                  )}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold" style={{ color: agent.color }}>
                    @{agent.shortName}
                  </span>
                  <span className="truncate text-xs text-slate-300">{agent.name}</span>
                </div>
                <p className="truncate text-[10px] text-slate-600">{agent.role}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mb-2 mt-7 flex items-center justify-between px-2">
          <p className="text-[10px] font-bold tracking-[.18em] text-slate-500">CONVERSACIONES</p>
          <Search className="size-3.5 text-slate-600" />
        </div>
        <div className="space-y-1 pb-6">
          {conversations.slice(0, 8).map((conversation) => (
            <button
              key={conversation.id}
              onClick={() => onSelectConversation(conversation)}
              className={cn(
                "w-full rounded-xl px-3 py-2.5 text-left text-xs transition",
                currentId === conversation.id
                  ? "bg-white/[.07] text-slate-100"
                  : "text-slate-500 hover:bg-white/[.035] hover:text-slate-300",
              )}
            >
              <span className="block truncate">{conversation.title}</span>
              <span className="mt-1 block text-[10px] text-slate-700">
                {new Date(conversation.updatedAt).toLocaleDateString("es-PE")}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-white/[.07] p-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/[.035] p-3">
          <div className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-cyan-300 to-blue-500 text-xs font-bold text-slate-950">
            EV
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-slate-200">Equipo técnico</p>
            <div className="flex items-center gap-1 text-[10px] text-emerald-400">
              <Radio className="size-2.5" /> Espacio local
            </div>
          </div>
          <ChevronDown className="size-4 text-slate-600" />
        </div>
      </div>
    </aside>
  );
}
