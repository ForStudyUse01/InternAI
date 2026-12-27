export function initialsFromWords(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "?"
  );
}

export function initialsFirstLast(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

// Literal class names: Tailwind only generates classes it can read in the source.
const AVATAR_TONES = [
  "bg-[color:color-mix(in_srgb,var(--ds-chart-1)_18%,var(--ds-surface))] text-[var(--ds-text)]",
  "bg-[color:color-mix(in_srgb,var(--ds-chart-2)_18%,var(--ds-surface))] text-[var(--ds-text)]",
  "bg-[color:color-mix(in_srgb,var(--ds-chart-3)_18%,var(--ds-surface))] text-[var(--ds-text)]",
  "bg-[color:color-mix(in_srgb,var(--ds-chart-4)_18%,var(--ds-surface))] text-[var(--ds-text)]",
  "bg-[color:color-mix(in_srgb,var(--ds-chart-5)_18%,var(--ds-surface))] text-[var(--ds-text)]",
  "bg-[color:color-mix(in_srgb,var(--ds-chart-6)_18%,var(--ds-surface))] text-[var(--ds-text)]"
];

export function toneForName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}
