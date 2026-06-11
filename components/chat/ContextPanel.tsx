"use client";

import {
  AlertTriangle,
  CheckCircle2,
  CircleHelp,
  ClipboardList,
  FileText,
  Save,
  X,
} from "lucide-react";
import type { Conversation, ProjectContext } from "@/lib/types";
import { Button } from "@/components/ui/Button";

function ContextList({
  title,
  icon,
  items,
  empty,
}: {
  title: string;
  icon: React.ReactNode;
  items: string[];
  empty: string;
}) {
  return (
    <section>
      <div className="mb-2 flex items-center gap-2 text-[10px] font-bold tracking-[.16em] text-slate-500">
        {icon}
        {title}
        <span className="ml-auto rounded-full bg-white/[.05] px-2 py-0.5 text-[9px] text-slate-600">
          {items.length}
        </span>
      </div>
      <div className="space-y-2">
        {items.length ? (
          items.slice(-5).map((item, index) => (
            <div
              key={`${item}-${index}`}
              className="rounded-xl border border-white/[.06] bg-white/[.025] p-3 text-[11px] leading-5 text-slate-400"
            >
              {item}
            </div>
          ))
        ) : (
          <p className="rounded-xl border border-dashed border-white/[.06] p-3 text-[10px] text-slate-700">
            {empty}
          </p>
        )}
      </div>
    </section>
  );
}

export function ContextPanel({
  conversation,
  onChange,
  onSave,
  onClose,
  saving,
}: {
  conversation?: Conversation;
  onChange: (context: ProjectContext) => void;
  onSave: () => void;
  onClose: () => void;
  saving: boolean;
}) {
  if (!conversation) return null;
  const context = conversation.context;
  return (
    <aside className="absolute inset-y-0 right-0 z-30 flex w-[340px] flex-col border-l border-white/[.07] bg-[#0b111d]/97 backdrop-blur-xl xl:static">
      <div className="flex h-16 items-center justify-between border-b border-white/[.07] px-5">
        <div>
          <p className="text-xs font-semibold text-slate-200">Contexto del proyecto</p>
          <p className="mt-0.5 text-[10px] text-slate-600">Memoria compartida de la sala</p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="size-4" />
        </Button>
      </div>
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5">
        <section>
          <label className="mb-2 flex items-center gap-2 text-[10px] font-bold tracking-[.16em] text-slate-500">
            <FileText className="size-3.5" />
            CONTEXTO BASE
          </label>
          <textarea
            value={context.baseContext}
            onChange={(event) =>
              onChange({ ...context, baseContext: event.target.value })
            }
            rows={7}
            placeholder="Proyecto, ubicación, alcance, etapa, restricciones, hitos y criterios confirmados..."
            className="w-full resize-none rounded-xl border border-white/[.08] bg-white/[.025] p-3 text-xs leading-5 text-slate-300 outline-none transition placeholder:text-slate-700 focus:border-cyan-300/30"
          />
          <Button
            size="sm"
            className="mt-2 w-full"
            onClick={onSave}
            disabled={saving}
          >
            <Save className="size-3.5" />
            {saving ? "Guardando..." : "Guardar contexto"}
          </Button>
        </section>
        {context.summary && (
          <section>
            <p className="mb-2 text-[10px] font-bold tracking-[.16em] text-slate-500">
              RESUMEN ACUMULADO
            </p>
            <div className="rounded-xl border border-cyan-300/10 bg-cyan-300/[.035] p-3 text-[11px] leading-5 text-slate-400">
              {context.summary}
            </div>
          </section>
        )}
        <ContextList
          title="DECISIONES"
          icon={<CheckCircle2 className="size-3.5 text-emerald-400" />}
          items={context.decisions}
          empty="Todavía no hay decisiones registradas."
        />
        <ContextList
          title="PENDIENTES"
          icon={<ClipboardList className="size-3.5 text-blue-400" />}
          items={context.actionItems}
          empty="El moderador extraerá las acciones."
        />
        <ContextList
          title="RIESGOS"
          icon={<AlertTriangle className="size-3.5 text-amber-400" />}
          items={context.risks}
          empty="No se han detectado riesgos todavía."
        />
        <ContextList
          title="CONSULTAS ABIERTAS"
          icon={<CircleHelp className="size-3.5 text-fuchsia-400" />}
          items={context.openQuestions}
          empty="No hay consultas formales registradas."
        />
      </div>
    </aside>
  );
}
