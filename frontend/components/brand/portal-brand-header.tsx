import Image from "next/image";
import { BRAND_LOGO_PATH, BRAND_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";

type PortalBrandHeaderProps = {
  portalLabel: string;
  /** Icon-only rail mode: drops the label/name text, keeps the logo centered. */
  collapsed?: boolean;
};

export function PortalBrandHeader({ portalLabel, collapsed = false }: PortalBrandHeaderProps) {
  return (
    <div className={cn("mb-4 px-2 py-1.5", collapsed && "px-0")}>
      <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
        {/* Explicit h-9 w-9 (36px) keeps both axes CSS-governed to match the width/height
            props — without it, Tailwind's preflight `img { height: auto }` only overrides
            height, leaving width attribute-governed, which Next.js flags as a size mismatch. */}
        <Image
          src={BRAND_LOGO_PATH}
          alt={collapsed ? `${BRAND_NAME} — ${portalLabel}` : ""}
          width={36}
          height={36}
          className="h-9 w-9 shrink-0 rounded-lg object-contain"
          aria-hidden={collapsed ? undefined : true}
        />
        {!collapsed ? (
          <div className="min-w-0">
            <h2 className="truncate text-[0.9375rem] font-semibold leading-tight text-[var(--ds-text)]">{BRAND_NAME}</h2>
            <p className="mt-0.5 truncate text-xs text-[var(--ds-muted)]">{portalLabel}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
