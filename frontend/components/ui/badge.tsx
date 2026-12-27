import type { LucideIcon } from "lucide-react";
import { AppIcon } from "@/components/icons/app-icon";
import { cn } from "@/lib/utils";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger" | "info" | "emerald" | "purple";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "border-[var(--ds-border)] bg-[var(--ds-surface-raised)] text-[var(--ds-text-secondary)]",
  accent: "border-[var(--ds-border)] bg-[var(--ds-surface-raised)] text-[var(--ds-accent)]",
  success: "border-transparent bg-[var(--ds-success-bg)] text-[var(--ds-success)]",
  warning: "border-transparent bg-[var(--ds-warning-bg)] text-[var(--ds-warning)]",
  danger: "border-transparent bg-[var(--ds-danger-bg)] text-[var(--ds-danger)]",
  info: "border-transparent bg-[var(--ds-info-bg)] text-[var(--ds-info)]",
  emerald: "border-transparent bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-400",
  purple: "border-transparent bg-purple-500/10 text-purple-700 dark:bg-purple-400/10 dark:text-purple-300"
};

type BadgeProps = {
  tone?: BadgeTone;
  icon?: LucideIcon;
  dot?: boolean;
  className?: string;
  children: React.ReactNode;
};

export function Badge({ tone = "neutral", icon, dot, className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-none",
        TONE_CLASSES[tone],
        className
      )}
    >
      {dot ? <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full bg-current")} /> : null}
      {icon ? <AppIcon icon={icon} size="xs" className="text-current" /> : null}
      {children}
    </span>
  );
}
