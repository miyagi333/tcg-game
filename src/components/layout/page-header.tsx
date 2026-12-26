import * as React from "react";

import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/**
 * Standard page intro: eyebrow, title, description and optional actions.
 * Keeps every placeholder route visually consistent.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  badge,
  actions,
  align = "left",
  className,
  children,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  badge?: string;
  actions?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
  children?: React.ReactNode;
}) {
  const centered = align === "center";

  return (
    <div className={cn("border-b border-border bg-hero-glow", className)}>
      <Container className={cn("py-14 sm:py-18 lg:py-20", centered && "text-center")}>
        <div className={cn("max-w-3xl", centered && "mx-auto")}>
          {eyebrow || badge ? (
            <div
              className={cn("mb-5 flex flex-wrap items-center gap-2", centered && "justify-center")}
            >
              {eyebrow ? (
                <span className="text-xs font-semibold tracking-wider text-brand-purple uppercase">
                  {eyebrow}
                </span>
              ) : null}
              {badge ? <Badge variant="purple">{badge}</Badge> : null}
            </div>
          ) : null}

          <h1 className="text-display-sm font-semibold tracking-tight text-foreground sm:text-display-md">
            {title}
          </h1>

          {description ? (
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              {description}
            </p>
          ) : null}

          {actions ? (
            <div
              className={cn("mt-8 flex flex-wrap items-center gap-3", centered && "justify-center")}
            >
              {actions}
            </div>
          ) : null}

          {children}
        </div>
      </Container>
    </div>
  );
}
