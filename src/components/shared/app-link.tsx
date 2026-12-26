import Link from "next/link";
import type { Route } from "next";

import { cn } from "@/lib/utils";

type AppLinkProps = {
  /** Absolute app path (e.g. `/generators`) or an external URL. */
  href: string;
  className?: string;
  children: React.ReactNode;
  "aria-label"?: string;
  "aria-current"?: "page" | "true" | "false";
  title?: string;
  onClick?: () => void;
};

const EXTERNAL_PATTERN = /^(https?:|mailto:)/;

/**
 * Thin wrapper around `next/link` for links that come from config or data.
 *
 * `typedRoutes` narrows `href` to known routes, while navigation config is
 * validated at runtime with Zod — this component is the single place where
 * those two worlds meet. External URLs render a plain anchor.
 */
export function AppLink({ href, className, children, onClick, ...rest }: AppLinkProps) {
  if (EXTERNAL_PATTERN.test(href)) {
    return (
      <a
        href={href}
        className={className}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        {...rest}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href as Route} className={cn(className)} onClick={onClick} {...rest}>
      {children}
    </Link>
  );
}
