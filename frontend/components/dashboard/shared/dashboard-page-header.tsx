import { cn } from "@/lib/utils";

type DashboardPageHeaderProps = {
  /** The area name above the title. Hidden unless a portal stylesheet shows it (the intern portal does). */
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
  /** Admin views use the page title as their h1; elsewhere the shell banner holds the h1. */
  titleAs?: "h1" | "h2";
};

export function DashboardPageHeader({ eyebrow, title, subtitle, actions, className, titleAs: Title = "h2" }: DashboardPageHeaderProps) {
  return (
    <div className={cn("ds-page-header flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between ds-animate-in", className)}>
      <div className="min-w-0">
        {eyebrow && <p className="ds-eyebrow hidden">{eyebrow}</p>}
        <Title className="ds-h1">{title}</Title>
        {subtitle && <p className="ds-caption mt-2 max-w-2xl">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
