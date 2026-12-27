"use client";

import { Moon, Sun } from "lucide-react";
import { AppIcon } from "@/components/icons/app-icon";
import { useTheme } from "@/components/theme/theme-provider";
import { cn } from "@/lib/utils";

/** Light/dark button shared by the public navbar and the dashboard headers. */
export function AppearanceToggle({ className }: { className?: string }) {
  const { appearance, setAppearance } = useTheme();

  // Both icons render and CSS picks one: the server cannot know the stored appearance.
  return (
    <button
      type="button"
      onClick={() => setAppearance(appearance === "dark" ? "light" : "dark")}
      className={cn(
        "border border-[var(--ds-border)] bg-[var(--ds-surface)] text-[var(--ds-muted)] transition hover:bg-[var(--ds-surface-raised)] hover:text-[var(--ds-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-focus-ring)]",
        className
      )}
      aria-label="Switch between light and dark mode"
      data-cursor="button"
    >
      <span className="hidden dark:block">
        <AppIcon icon={Sun} size="md" />
      </span>
      <span className="block dark:hidden">
        <AppIcon icon={Moon} size="md" />
      </span>
    </button>
  );
}
