"use client";

import { Clock3, Copy, UserRound } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { AgentConfig, ChatMessage } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AgentAvatar } from "./AgentAvatar";

export function MessageBubble({
  message,
  agent,
}: {
  message: ChatMessage;
  agent?: AgentConfig;
}) {
  const isUser = message.role === "user";
  const isModerator = message.role === "moderator";
  return (
    <article
      className={cn(
        "group relative flex gap-3",
        isUser && "ml-auto max-w-[86%] flex-row-reverse md:max-w-[72%]",
      )}
    >
      {isUser ? (
        <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-slate-700 text-slate-300">
          <UserRound className="size-4" />
        </div>
      ) : (
        <AgentAvatar agent={agent} />
      )}
      <div className={cn("min-w-0", !isUser && "max-w-[880px] flex-1")}>
        <div className={cn("mb-1.5 flex items-center gap-2", isUser && "justify-end")}>
          <span
            className="text-xs font-semibold"
            style={{ color: isUser ? "#cbd5e1" : agent?.color }}
          >
            {isUser ? "Tú" : `@${message.agentId}`}
          </span>
          {!isUser && (
            <span className="text-[10px] text-slate-600">{agent?.name}</span>
          )}
          <span className="text-[10px] text-slate-700">
            {new Date(message.createdAt).toLocaleTimeString("es-PE", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
        <div
          className={cn(
            "relative rounded-2xl border px-4 py-3.5 text-sm leading-6",
            isUser
              ? "border-cyan-300/20 bg-cyan-300/[.09] text-slate-200"
              : isModerator
                ? "border-amber-300/20 bg-gradient-to-br from-amber-300/[.08] to-cyan-300/[.035] text-slate-200 shadow-[0_18px_60px_rgba(0,0,0,.2)]"
                : "border-white/[.07] bg-white/[.035] text-slate-300",
          )}
        >
          {isModerator && (
            <div className="mb-3 flex items-center justify-between border-b border-white/[.07] pb-3">
              <span className="text-[10px] font-bold tracking-[.18em] text-amber-300">
                SÍNTESIS CONSOLIDADA
              </span>
              <button
                onClick={() => navigator.clipboard.writeText(message.content)}
                className="rounded-lg p-1.5 text-slate-600 transition hover:bg-white/[.06] hover:text-slate-300"
                title="Copiar síntesis"
              >
                <Copy className="size-3.5" />
              </button>
            </div>
          )}
          <div className="prose-chat">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
          </div>
        </div>
        {message.metadata && !isUser && (
          <div className="mt-1.5 flex items-center gap-3 px-1 text-[9px] uppercase tracking-wider text-slate-700">
            <span>{message.metadata.model}</span>
            {message.metadata.durationMs && (
              <span className="flex items-center gap-1">
                <Clock3 className="size-2.5" />
                {(message.metadata.durationMs / 1000).toFixed(1)}s
              </span>
            )}
            {message.metadata.outputTokens && (
              <span>{message.metadata.outputTokens} tokens</span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
