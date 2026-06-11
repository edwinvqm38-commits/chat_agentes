import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "icon";
};

export function Button({
  className,
  variant = "secondary",
  size = "md",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70 disabled:cursor-not-allowed disabled:opacity-45",
        variant === "primary" &&
          "bg-cyan-300 text-slate-950 shadow-[0_10px_35px_rgba(74,222,218,.16)] hover:bg-cyan-200",
        variant === "secondary" &&
          "border border-white/10 bg-white/[.055] text-slate-100 hover:border-white/20 hover:bg-white/[.09]",
        variant === "ghost" &&
          "text-slate-400 hover:bg-white/[.06] hover:text-slate-100",
        size === "sm" && "h-9 px-3 text-xs",
        size === "md" && "h-11 px-4 text-sm",
        size === "icon" && "size-10",
        className,
      )}
      {...props}
    />
  );
}
