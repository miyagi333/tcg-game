import { Check, Clock } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * Reusable "this route is planned, not built yet" panel.
 *
 * Every placeholder route composes this so the foundation looks intentional
 * and the eventual real pages can replace it one by one.
 */
export function PlaceholderPanel({
  title,
  description,
  planned = [],
  status = "planned",
  className,
  children,
}: {
  title: string;
  description: string;
  planned?: string[];
  status?: "planned" | "in-progress" | "available";
  className?: string;
  children?: React.ReactNode;
}) {
  const statusLabel =
    status === "available" ? "Available" : status === "in-progress" ? "In progress" : "Planned";

  return (
    <Card className={cn("border-dashed bg-surface/60", className)}>
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={status === "available" ? "purple" : "neutral"}>
            {status === "available" ? <Check className="size-3" /> : <Clock className="size-3" />}
            {statusLabel}
          </Badge>
          <span className="text-xs text-subtle-foreground">Foundation scaffold</span>
        </div>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>

      {planned.length > 0 ? (
        <CardContent>
          <h3 className="text-xs font-semibold tracking-wider text-subtle-foreground uppercase">
            What is planned here
          </h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {planned.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                <span
                  className="mt-1 size-1.5 shrink-0 rounded-full bg-brand-purple"
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </CardContent>
      ) : null}

      {children}
    </Card>
  );
}
