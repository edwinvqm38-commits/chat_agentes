"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Bot, Sparkles } from "lucide-react";
import type { AgentConfig, ChatMessage } from "@/lib/types";
import { MessageBubble } from "./MessageBubble";

export function MessageList({
  messages,
  agents,
  loading,
  selectedAgents,
}: {
  messages: ChatMessage[];
  agents: AgentConfig[];
  loading: boolean;
  selectedAgents: string[];
}) {
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  if (!messages.length) {
    return (
      <div className="flex min-h-full items-center justify-center px-6 py-16">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto mb-6 grid size-16 place-items-center rounded-2xl border border-cyan-300/20 bg-cyan-300/[.07] text-cyan-300 shadow-[0_20px_70px_rgba(34,211,238,.08)]">
            <Sparkles className="size-7" />
          </div>
          <p className="mb-2 text-[10px] font-bold tracking-[.24em] text-cyan-300/70">
            SALA DE COORDINACIÓN
          </p>
          <h1 className="text-balance text-2xl font-semibold tracking-tight text-white md:text-3xl">
            Convoca a tu oficina técnica.
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
            Menciona a un especialista o describe el problema. El orquestador elegirá
            los agentes relevantes y el moderador consolidará la respuesta.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-2">
            {["@IC Ingeniería", "@PM Cronograma", "@RG Permisos", "@COST Presupuesto", "@todos Mesa completa"].map(
              (label) => (
                <span
                  key={label}
                  className="rounded-full border border-white/[.07] bg-white/[.035] px-3 py-1.5 text-[11px] text-slate-500"
                >
                  {label}
                </span>
              ),
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-7 px-4 py-8 md:px-8">
      {messages.map((message) => (
        <motion.div
          key={message.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <MessageBubble
            message={message}
            agent={agents.find((agent) => agent.id === message.agentId)}
          />
        </motion.div>
      ))}
      {loading && (
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <div className="grid size-10 place-items-center rounded-xl border border-cyan-300/20 bg-cyan-300/[.06] text-cyan-300">
            <Bot className="size-4" />
          </div>
          <div>
            <p className="mb-1 text-slate-400">
              {selectedAgents.length
                ? `Consultando ${selectedAgents.map((id) => `@${id}`).join(", ")}`
                : "El orquestador está analizando la consulta"}
            </p>
            <div className="flex gap-1">
              {[0, 1, 2].map((index) => (
                <motion.span
                  key={index}
                  className="size-1.5 rounded-full bg-cyan-300"
                  animate={{ opacity: [0.2, 1, 0.2], y: [0, -2, 0] }}
                  transition={{ duration: 1, repeat: Infinity, delay: index * 0.15 }}
                />
              ))}
            </div>
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
