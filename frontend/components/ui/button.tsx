import Link from "next/link";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  href?: string;
};

const baseClasses =
  "ds-button tilt-3d inline-flex items-center justify-center gap-2 rounded-lg font-medium transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-focus-ring,rgba(59,130,246,0.45))] disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.99]";

const variants = {
  primary:
    "bg-[var(--ds-primary)] text-[var(--ds-on-primary)] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(16,24,40,0.16)] hover:bg-[var(--ds-primary-hover)]",
  secondary:
    "border border-[var(--ds-border)] bg-[var(--ds-surface)] text-[var(--ds-text)] shadow-[var(--ds-elev)] hover:border-[var(--ds-border-hover)] hover:bg-[var(--ds-surface-hover)]",
  ghost: "bg-transparent text-[var(--ds-text-secondary)] hover:bg-[var(--ds-hover)] hover:text-[var(--ds-text)]"
};

const sizes = {
  sm: "h-9 px-3.5 text-[0.8125rem]",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-[0.9375rem]"
};

export function Button({ className, variant = "primary", size = "md", href, children, ...props }: ButtonProps) {
  const finalClassName = cn(baseClasses, variants[variant], sizes[size], className);

  if (href) {
    return (
      <Link href={href} prefetch className={finalClassName} data-cursor="button">
        {children}
      </Link>
    );
  }

  return (
    <button className={finalClassName} data-cursor="button" {...props}>
      {children}
    </button>
  );
}
