import {
  ChartNoAxesCombined,
  CircuitBoard,
  Files,
  GanttChartSquare,
  ScanText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { AgentConfig, AgentId } from "@/lib/types";
import { cn } from "@/lib/utils";

const icons = {
  CircuitBoard,
  GanttChartSquare,
  ShieldCheck,
  ChartNoAxesCombined,
  ScanText,
  Files,
  Sparkles,
};

export function AgentAvatar({
  agent,
  id,
  size = "md",
}: {
  agent?: AgentConfig;
  id?: AgentId;
  size?: "sm" | "md" | "lg";
}) {
  const Icon = agent ? icons[agent.icon as keyof typeof icons] || Sparkles : Sparkles;
  const color = agent?.color || "#58d6c7";
  return (
    <div
      className={cn(
        "grid shrink-0 place-items-center rounded-xl border bg-slate-950/70 shadow-inner",
        size === "sm" && "size-8",
        size === "md" && "size-10",
        size === "lg" && "size-12",
      )}
      style={{ borderColor: `${color}55`, color, backgroundColor: `${color}12` }}
      title={agent?.name || id}
    >
      <Icon className={cn(size === "sm" ? "size-4" : "size-5")} />
    </div>
  );
}
