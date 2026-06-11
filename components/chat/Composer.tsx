"use client";

import { CornerDownLeft, Paperclip, SendHorizontal, WandSparkles } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";

export function Composer({
  onSend,
  loading,
}: {
  onSend: (message: string) => void;
  loading: boolean;
}) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const submit = () => {
    const message = value.trim();
    if (!message || loading) return;
    setValue("");
    onSend(message);
    textareaRef.current?.focus();
  };

  return (
    <div className="border-t border-white/[.06] bg-[#0b111d]/80 px-3 py-3 backdrop-blur-xl md:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-2xl border border-white/[.1] bg-[#111a29] p-2 shadow-[0_18px_70px_rgba(0,0,0,.32)] transition focus-within:border-cyan-300/30">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                submit();
              }
            }}
            placeholder="Escribe una consulta o menciona @IC, @PM, @RG, @COST, @QA, @DOC, @todos..."
            rows={2}
            className="max-h-40 min-h-14 w-full resize-none bg-transparent px-2 py-2 text-sm leading-6 text-slate-200 outline-none placeholder:text-slate-600"
          />
          <div className="flex items-center justify-between border-t border-white/[.06] pt-2">
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" disabled title="Adjuntos en Fase 2">
                <Paperclip className="size-4" />
              </Button>
              <Button variant="ghost" size="sm" disabled title="Herramientas en Fase 2">
                <WandSparkles className="size-3.5" />
                Acciones
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-1 text-[10px] text-slate-700 sm:flex">
                <CornerDownLeft className="size-3" /> Enter para enviar
              </span>
              <Button
                variant="primary"
                size="icon"
                onClick={submit}
                disabled={loading || !value.trim()}
                title="Enviar"
              >
                <SendHorizontal className="size-4" />
              </Button>
            </div>
          </div>
        </div>
        <p className="mt-2 text-center text-[9px] text-slate-700">
          Verifica los criterios técnicos antes de incorporarlos a documentos contractuales.
        </p>
      </div>
    </div>
  );
}
