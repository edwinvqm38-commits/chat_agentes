"use client";

import { ChevronDown, Save, Settings2, X } from "lucide-react";
import type { AgentPreferences } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { AgentAvatar } from "./AgentAvatar";

export function AgentSettingsPanel({
  preferences,
  onChange,
  onSave,
  onClose,
  saving,
}: {
  preferences: AgentPreferences;
  onChange: (preferences: AgentPreferences) => void;
  onSave: () => void;
  onClose: () => void;
  saving: boolean;
}) {
  return (
    <aside className="absolute inset-y-0 right-0 z-30 flex w-[360px] max-w-full flex-col border-l border-white/[.07] bg-[#0b111d]/97 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between border-b border-white/[.07] px-5">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Settings2 className="size-4 text-cyan-300" />
            Configuración de agentes
          </p>
          <p className="mt-0.5 text-[10px] text-slate-600">Claves solo en el servidor</p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="size-4" />
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-5">
        <label className="mb-1.5 block text-[10px] font-bold tracking-[.14em] text-slate-500">
          PROVEEDOR
        </label>
        <div className="relative mb-6">
          <select
            value={preferences.provider}
            onChange={(event) =>
              onChange({
                ...preferences,
                provider: event.target.value as AgentPreferences["provider"],
              })
            }
            className="h-11 w-full appearance-none rounded-xl border border-white/[.08] bg-white/[.035] px-3 text-xs text-slate-300 outline-none focus:border-cyan-300/30"
          >
            <option value="openai">OpenAI compatible</option>
            <option value="openrouter">OpenRouter</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-3.5 size-4 text-slate-600" />
        </div>
        <div className="space-y-3">
          {preferences.agents.map((agent, index) => (
            <details
              key={agent.id}
              className="group rounded-xl border border-white/[.07] bg-white/[.025] open:border-white/[.12]"
            >
              <summary className="flex cursor-pointer list-none items-center gap-3 p-3">
                <AgentAvatar agent={agent} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-300">
                    @{agent.id} <span className="font-normal text-slate-600">{agent.name}</span>
                  </p>
                  <p className="truncate text-[10px] text-slate-700">{agent.model}</p>
                </div>
                <button
                  type="button"
                  onClick={(event) => {
                    event.preventDefault();
                    const agents = [...preferences.agents];
                    agents[index] = { ...agent, active: !agent.active };
                    onChange({ ...preferences, agents });
                  }}
                  className={`relative h-5 w-9 rounded-full transition ${
                    agent.active ? "bg-cyan-300" : "bg-slate-700"
                  }`}
                  aria-label={`Activar o desactivar ${agent.name}`}
                >
                  <span
                    className={`absolute top-0.5 size-4 rounded-full bg-slate-950 transition ${
                      agent.active ? "left-[18px]" : "left-0.5"
                    }`}
                  />
                </button>
              </summary>
              <div className="space-y-3 border-t border-white/[.06] p-3">
                <label className="block">
                  <span className="mb-1 block text-[9px] font-bold tracking-wider text-slate-600">
                    MODELO
                  </span>
                  <input
                    value={agent.model}
                    onChange={(event) => {
                      const agents = [...preferences.agents];
                      agents[index] = { ...agent, model: event.target.value };
                      onChange({ ...preferences, agents });
                    }}
                    className="h-9 w-full rounded-lg border border-white/[.07] bg-slate-950/50 px-2.5 text-[11px] text-slate-300 outline-none focus:border-cyan-300/30"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 flex justify-between text-[9px] font-bold tracking-wider text-slate-600">
                    TEMPERATURA <span>{agent.temperature.toFixed(2)}</span>
                  </span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={agent.temperature}
                    onChange={(event) => {
                      const agents = [...preferences.agents];
                      agents[index] = {
                        ...agent,
                        temperature: Number(event.target.value),
                      };
                      onChange({ ...preferences, agents });
                    }}
                    className="accent-cyan-300"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[9px] font-bold tracking-wider text-slate-600">
                    SYSTEM PROMPT
                  </span>
                  <textarea
                    value={agent.systemPrompt}
                    onChange={(event) => {
                      const agents = [...preferences.agents];
                      agents[index] = { ...agent, systemPrompt: event.target.value };
                      onChange({ ...preferences, agents });
                    }}
                    rows={6}
                    className="w-full resize-none rounded-lg border border-white/[.07] bg-slate-950/50 p-2.5 text-[10px] leading-4 text-slate-400 outline-none focus:border-cyan-300/30"
                  />
                </label>
              </div>
            </details>
          ))}
        </div>
      </div>
      <div className="border-t border-white/[.07] p-4">
        <Button variant="primary" className="w-full" onClick={onSave} disabled={saving}>
          <Save className="size-4" />
          {saving ? "Guardando..." : "Guardar configuración"}
        </Button>
      </div>
    </aside>
  );
}
