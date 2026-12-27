"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cloneElement, isValidElement, memo, useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { ChevronRight, UserCircle2 } from "lucide-react";
import { AppIcon } from "@/components/icons/app-icon";
import { Tooltip } from "@/components/ui/tooltip";
import { warmDashboardRoute } from "@/lib/intern-route-prefetch-scheduler";
import { cn } from "@/lib/utils";

export type DashboardSidebarItem = {
  label: string;
  href: string;
  icon: LucideIcon | React.ReactNode;
  badge?: number;
  navVariant?: "muted";
};

export type DashboardSidebarSection = {
  title: string;
  items: DashboardSidebarItem[];
  collapsible?: boolean;
  /** Icon shown in the collapsible header. Defaults to a user icon (intern profile). */
  collapsibleIcon?: LucideIcon;
};

type DashboardSidebarNavProps = {
  sections: DashboardSidebarSection[];
  isItemActive: (pathname: string, href: string) => boolean;
  onNavigate?: () => void;
  /** Icon-only rail mode. Collapsible sections flatten (no room for nested headers) and every item gets a hover/focus tooltip instead of an inline label. */
  collapsed?: boolean;
};

function SidebarIcon({ icon }: { icon: LucideIcon | React.ReactNode }) {
  if (isValidElement(icon)) {
    const element = icon as React.ReactElement<{ className?: string }>;
    return cloneElement(element, { className: cn(element.props.className, "!text-current") });
  }
  return <AppIcon icon={icon as LucideIcon} className="!text-current" />;
}

function slugifySectionTitle(title: string) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function SidebarSectionItems({
  items,
  pathname,
  pendingHref,
  isItemActive,
  warmRoute,
  onItemClick,
  collapsed
}: {
  items: DashboardSidebarItem[];
  pathname: string;
  pendingHref: string | null;
  isItemActive: (pathname: string, href: string) => boolean;
  warmRoute: (href: string, immediate?: boolean) => void;
  onItemClick: (href: string) => void;
  collapsed?: boolean;
}) {
  return (
    <ul className={cn("mt-2.5 space-y-1.5", collapsed && "flex flex-col items-center space-y-1")}>
      {items.map((item) => {
        const active = isItemActive(pathname, item.href) || pendingHref === item.href;
        const muted = item.navVariant === "muted";
        const link = (
          <Link
            href={item.href}
            prefetch
            scroll
            aria-current={active ? "page" : undefined}
            aria-label={collapsed ? item.label : undefined}
            onMouseEnter={() => warmRoute(item.href)}
            onFocus={() => warmRoute(item.href)}
            onPointerDown={() => warmRoute(item.href, true)}
            onClick={() => onItemClick(item.href)}
            className={cn(
              "group relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-focus-ring)]",
              collapsed && "h-11 w-11 justify-center gap-0 p-0",
              active
                ? "bg-[var(--ds-surface-raised)] font-semibold text-[var(--ds-text)] shadow-[inset_0_0_0_1px_var(--ds-border)] [&_svg]:!text-[var(--ds-primary-text)]"
                : cn(
                    "text-[var(--ds-text-secondary)] hover:bg-[var(--ds-hover)] hover:text-[var(--ds-text)]",
                    !collapsed && "hover:translate-x-0.5"
                  ),
              muted && "opacity-90"
            )}
          >
            <SidebarIcon icon={item.icon} />
            {!collapsed ? <span className="flex-1">{item.label}</span> : null}
            {!collapsed && item.badge && item.badge > 0 ? (
              <span className="rounded-full bg-[var(--ds-primary)] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[var(--ds-on-primary)]">
                {item.badge > 9 ? "9+" : item.badge}
              </span>
            ) : null}
            {collapsed && item.badge && item.badge > 0 ? (
              <span
                className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--ds-primary)]"
                aria-hidden
              />
            ) : null}
          </Link>
        );

        return <li key={item.href}>{collapsed ? <Tooltip content={item.label} side="right">{link}</Tooltip> : link}</li>;
      })}
    </ul>
  );
}

function CollapsibleSidebarSection({
  section,
  pathname,
  pendingHref,
  isItemActive,
  warmRoute,
  onItemClick
}: {
  section: DashboardSidebarSection;
  pathname: string;
  pendingHref: string | null;
  isItemActive: (pathname: string, href: string) => boolean;
  warmRoute: (href: string, immediate?: boolean) => void;
  onItemClick: (href: string) => void;
}) {
  const hasActiveChild = useMemo(
    () => section.items.some((item) => isItemActive(pathname, item.href) || pendingHref === item.href),
    [section.items, pathname, pendingHref, isItemActive]
  );
  const [open, setOpen] = useState(hasActiveChild);
  // A folded section must still show unread counts from the links inside it.
  const badge = section.items.reduce((total, item) => total + (item.badge ?? 0), 0);
  const panelId = `sidebar-section-${slugifySectionTitle(section.title)}`;
  const HeaderIcon = section.collapsibleIcon ?? UserCircle2;

  useEffect(() => {
    if (hasActiveChild) setOpen(true);
  }, [hasActiveChild]);

  const toggle = useCallback(() => setOpen((prev) => !prev), []);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggle();
      }
    },
    [toggle]
  );

  return (
    <div>
      <button
        type="button"
        onClick={toggle}
        onKeyDown={handleKeyDown}
        aria-expanded={open}
        aria-controls={panelId}
        className={cn(
          "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left transition-colors duration-100 hover:bg-[var(--ds-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-focus-ring)]",
          hasActiveChild && !open && "bg-[var(--ds-hover)]"
        )}
      >
        <AppIcon icon={HeaderIcon} size="xs" className={hasActiveChild ? "!text-[var(--ds-accent)]" : undefined} />
        <span
          className={cn(
            "flex-1 text-xs font-medium",
            hasActiveChild ? "text-[var(--ds-text)]" : "text-[var(--ds-muted)]"
          )}
        >
          {section.title}
        </span>
        {!open && badge > 0 ? (
          <span className="rounded-full bg-[var(--ds-primary)] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[var(--ds-on-primary)]">
            {badge > 9 ? "9+" : badge}
          </span>
        ) : hasActiveChild && !open ? (
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ds-primary)]" aria-hidden />
        ) : null}
        <motion.span
          animate={{ rotate: open ? 90 : 0 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          className="flex shrink-0 items-center justify-center"
        >
          <AppIcon icon={ChevronRight} size="xs" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={panelId}
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <SidebarSectionItems
              items={section.items}
              pathname={pathname}
              pendingHref={pendingHref}
              isItemActive={isItemActive}
              warmRoute={warmRoute}
              onItemClick={onItemClick}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function SidebarNavInner({ sections, isItemActive, onNavigate, collapsed = false }: DashboardSidebarNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const warmRoute = useCallback(
    (href: string, immediate = false) => {
      warmDashboardRoute(router, href, immediate);
    },
    [router]
  );

  const onItemClick = useCallback(
    (href: string) => {
      warmRoute(href, true);
      setPendingHref(href);
      onNavigate?.();
    },
    [warmRoute, onNavigate]
  );

  return (
    <nav
      aria-label="Primary"
      className={cn(
        "sidebar-nav-scroll mt-4 min-h-0 flex-1 space-y-4 pr-1 pb-3",
        collapsed && "flex flex-col items-center pr-0"
      )}
    >
      {sections.map((section, index) => {
        // A globally collapsed rail has no room for a nested collapsible
        // header -- flatten every section (including collapsible ones) to a
        // plain icon list, separated by a thin divider instead of a title.
        if (section.collapsible && !collapsed) {
          return (
            <CollapsibleSidebarSection
              key={section.title}
              section={section}
              pathname={pathname}
              pendingHref={pendingHref}
              isItemActive={isItemActive}
              warmRoute={warmRoute}
              onItemClick={onItemClick}
            />
          );
        }

        return (
          <div key={section.title} className={collapsed ? "w-full" : undefined}>
            {collapsed ? (
              index > 0 ? <div className="mx-auto mb-1 h-px w-8 bg-[var(--ds-border)]" aria-hidden /> : null
            ) : (
              <p className="px-3 text-xs font-medium text-[var(--ds-muted)]">
                {section.title}
              </p>
            )}
            <SidebarSectionItems
              items={section.items}
              pathname={pathname}
              pendingHref={pendingHref}
              isItemActive={isItemActive}
              warmRoute={warmRoute}
              onItemClick={onItemClick}
              collapsed={collapsed}
            />
          </div>
        );
      })}
    </nav>
  );
}

export const DashboardSidebarNav = memo(SidebarNavInner);

export function useDashboardSidebarSections(
  buildSections: (chatUnread?: number) => DashboardSidebarSection[],
  chatUnread = 0
) {
  return useMemo(() => buildSections(chatUnread), [buildSections, chatUnread]);
}
