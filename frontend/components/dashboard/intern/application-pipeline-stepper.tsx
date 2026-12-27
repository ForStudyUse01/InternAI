import { cn } from "@/lib/utils";

const PIPELINE_STEPS = [
  { key: "applied", label: "Applied" },
  { key: "under_review", label: "Under Review" },
  { key: "shortlisted", label: "Shortlisted" },
  { key: "interview_scheduled", label: "Interview" },
  { key: "technical_round", label: "Technical" },
  { key: "hr_round", label: "HR Round" },
  { key: "selected", label: "Selected" }
] as const;

function normalizeStatus(status: string) {
  const value = String(status || "").toLowerCase();
  if (value === "screening" || value === "reviewed") return "under_review";
  if (value === "interview" || value === "interview_completed") return "interview_scheduled";
  if (value === "offered") return "selected";
  return value;
}

type ApplicationPipelineStepperProps = {
  status: string;
  compact?: boolean;
};

/** A stage that ended or paused the journey: one quiet banner instead of the track. */
function StatusBanner({ message, tone }: { message: string; tone: string }) {
  return (
    <p className={cn("flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium", tone)}>
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" aria-hidden />
      {message}
    </p>
  );
}

export function ApplicationPipelineStepper({ status, compact = false }: ApplicationPipelineStepperProps) {
  const normalized = normalizeStatus(status);
  const activeIdx = PIPELINE_STEPS.findIndex((step) => step.key === normalized);
  const resolvedIdx = activeIdx >= 0 ? activeIdx : 0;

  if (normalized === "rejected") {
    return <StatusBanner message="Application Rejected" tone="bg-[var(--ds-danger-bg)] text-[var(--ds-danger)]" />;
  }

  if (normalized === "withdrawn") {
    return <StatusBanner message="Application Withdrawn" tone="bg-[var(--ds-surface-raised)] text-[var(--ds-text-secondary)]" />;
  }

  // "on_hold" has no PIPELINE_STEPS entry (it's a pause, not a stage), and
  // this component only receives the current status -- not stageHistory --
  // so there's no reliable prior stage to resume the grid at. Showing a
  // banner (like the rejected/withdrawn cases above) avoids the alternative
  // of silently resetting the visible progress to just "Applied".
  if (normalized === "on_hold") {
    return <StatusBanner message="Application On Hold" tone="bg-[var(--ds-warning-bg)] text-[var(--ds-warning)]" />;
  }

  return (
    <div
      role="list"
      aria-label="Application pipeline progress"
      className={cn("grid gap-x-1.5 gap-y-3", compact ? "grid-cols-4 sm:grid-cols-7" : "grid-cols-2 sm:grid-cols-4 lg:grid-cols-7")}
    >
      {PIPELINE_STEPS.map((step, idx) => {
        const done = idx <= resolvedIdx;
        const isCurrent = idx === resolvedIdx;
        return (
          <div key={step.key} role="listitem" aria-current={isCurrent ? "step" : undefined} className="min-w-0">
            <span className={cn("block h-1 rounded-full", done ? "bg-[var(--ds-primary)]" : "bg-[var(--ds-border)]")} aria-hidden />
            <span
              className={cn(
                "mt-2 block text-xs leading-snug",
                isCurrent ? "font-semibold text-[var(--ds-text)]" : done ? "text-[var(--ds-text-secondary)]" : "text-[var(--ds-muted)]"
              )}
            >
              {step.label}
            </span>
            <span className="sr-only">{done ? " (completed)" : ""}</span>
          </div>
        );
      })}
    </div>
  );
}
