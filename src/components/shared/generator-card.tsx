import { ArrowUpRight } from "lucide-react";

import { AccentSwatch } from "@/components/shared/accent-swatch";
import { AppLink } from "@/components/shared/app-link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Generator } from "@/schemas/generator";

const statusVariant = {
  planned: "neutral",
  "in-progress": "blue",
  available: "purple",
} as const;

/**
 * Card used on the home page and the `/generators` index.
 */
export function GeneratorCard({ generator }: { generator: Generator }) {
  return (
    <Card className="group h-full transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-md">
      <CardHeader className="gap-3">
        <div className="flex items-center justify-between gap-3">
          <AccentSwatch accent={generator.accent} variant="tile" />
          <Badge variant={statusVariant[generator.status]}>
            {generator.status === "available"
              ? "Available"
              : generator.status === "in-progress"
                ? "In progress"
                : "Planned"}
          </Badge>
        </div>
        <CardTitle className="flex items-center gap-1.5">
          <AppLink
            href={`/generators/${generator.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {generator.name}
          </AppLink>
          <ArrowUpRight
            className="size-4 text-subtle-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
            aria-hidden="true"
          />
        </CardTitle>
        <CardDescription>{generator.summary}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto">
        <ul className="flex flex-wrap gap-1.5">
          {generator.tags.map((tag) => (
            <li key={tag}>
              <span className="inline-flex rounded-full bg-surface px-2.5 py-1 text-xs text-muted-foreground">
                {tag}
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
