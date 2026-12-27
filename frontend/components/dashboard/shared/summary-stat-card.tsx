import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { AppIcon } from "@/components/icons/app-icon";
import { cn } from "@/lib/utils";

export type StatTone = "blue" | "violet" | "emerald" | "amber" | "rose";

const TONE_CLASSES: Record<StatTone, string> = {
  blue: "bg-[var(--ds-surface-raised)] text-[var(--ds-chart-1)]",
  violet: "bg-[var(--ds-surface-raised)] text-[var(--ds-chart-3)]",
  emerald: "bg-[var(--ds-success-bg)] text-[var(--ds-success)]",
  amber: "bg-[var(--ds-warning-bg)] text-[var(--ds-warning)]",
  rose: "bg-[var(--ds-danger-bg)] text-[var(--ds-danger)]"
};

type SummaryStatCardProps = {
  title: string;
  value: string | number;
  suffix?: string;
  hint?: string;
  icon?: LucideIcon;
  tone?: StatTone;
  trend?: { direction: "up" | "down"; label: string };
};

export function SummaryStatCard({ title, value, suffix, hint, icon, tone, trend }: SummaryStatCardProps) {
  return (
    <ScrollReveal variant="fade-up" distance={10}>
      <Card className="ds-stat-card group h-full">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="ds-label">{title}</p>
            <p className="ds-stat-value">
              {value}
              {suffix || ""}
            </p>
            {trend ? (
              <p
                className={cn(
                  "mt-2 inline-flex items-center gap-1 text-xs font-semibold",
                  trend.direction === "up" ? "text-[var(--ds-success)]" : "text-[var(--ds-danger)]"
                )}
              >
                {trend.direction === "up" ? "↑" : "↓"} {trend.label}
              </p>
            ) : hint ? (
              <p className="ds-caption mt-2">{hint}</p>
            ) : null}
          </div>
          {icon ? (
            <span
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                tone ? TONE_CLASSES[tone] : "ds-stat-icon"
              )}
            >
              <AppIcon icon={icon} size="sm" className={tone ? "!text-current" : undefined} />
            </span>
          ) : null}
        </div>
      </Card>
    </ScrollReveal>
  );
}
