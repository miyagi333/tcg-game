import { cn } from "@/lib/utils";

/**
 * SVG Studio mark: a rounded square with a purple → blue → coral gradient and
 * a vector node motif. Rendered inline so it stays crisp at any size.
 */
export function LogoMark({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cn("size-8", className)}
      {...props}
    >
      <defs>
        <linearGradient
          id="svg-studio-mark"
          x1="0"
          y1="0"
          x2="32"
          y2="32"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="55%" stopColor="#2F6BFF" />
          <stop offset="100%" stopColor="#FF6B57" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#svg-studio-mark)" />
      <path
        d="M9 22C11.5 14.5 15.5 10 23 10"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="9" cy="22" r="2.6" fill="white" />
      <circle cx="23" cy="10" r="2.6" fill="white" />
    </svg>
  );
}

export function Logo({
  className,
  showWordmark = true,
  ...props
}: React.ComponentProps<"div"> & { showWordmark?: boolean }) {
  return (
    <div className={cn("inline-flex items-center gap-2.5", className)} {...props}>
      <LogoMark />
      {showWordmark ? (
        <span className="text-base font-semibold tracking-tight text-foreground">SVG Studio</span>
      ) : null}
    </div>
  );
}
