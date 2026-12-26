import { ArrowRight, ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import {
  GeneratorPreview,
  type GeneratorPreviewSlug,
} from "@/components/landing/generator-preview";
import { AppLink } from "@/components/shared/app-link";
import { Button } from "@/components/ui/button";
import type { Accent } from "@/schemas/site";
import { cn } from "@/lib/utils";

const featured: {
  slug: GeneratorPreviewSlug;
  name: string;
  description: string;
  category: string;
  accent: Accent;
}[] = [
  {
    slug: "blob",
    name: "Blob Generator",
    description: "Organic, smooth shapes for hero backgrounds, avatars and brand marks.",
    category: "Shapes",
    accent: "purple",
  },
  {
    slug: "wave",
    name: "Wave Generator",
    description: "Layered waves and section dividers that stay crisp at every breakpoint.",
    category: "Shapes",
    accent: "blue",
  },
  {
    slug: "gradient",
    name: "Gradient Generator",
    description: "Soft mesh and multi-stop gradients with clean, predictable colour stops.",
    category: "Backgrounds",
    accent: "blue",
  },
  {
    slug: "pattern",
    name: "Pattern Studio",
    description:
      "Eight seamless pattern families — Geometric, Organic, Op Art, Bauhaus, Memphis and more — with curated presets.",
    category: "Patterns",
    accent: "coral",
  },
];

const accentDot: Record<Accent, string> = {
  purple: "bg-brand-purple",
  blue: "bg-brand-blue",
  coral: "bg-brand-coral",
};

/**
 * Landing page generator grid: four large cards, each led by a bespoke SVG
 * preview of what the tool produces. The whole card is clickable through the
 * title link's stretched pseudo-element.
 */
export function GeneratorShowcase() {
  return (
    <Section id="generators" aria-labelledby="generators-heading">
      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-brand-purple uppercase">
              Generators
            </p>
            <h2
              id="generators-heading"
              className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              Four tools. Endless starting points.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Start from a considered preset, shape it to fit your project, and leave with clean
              vector code — no design software required.
            </p>
          </div>
          <Button asChild variant="outline" className="w-fit">
            <AppLink href="/generators">
              View all generators
              <ArrowRight />
            </AppLink>
          </Button>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-6">
          {featured.map((generator, index) => (
            <article
              key={generator.slug}
              className="group relative flex flex-col rounded-[26px] border border-border bg-card p-2 shadow-xs transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-1 hover:border-foreground/10 hover:shadow-lg"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-[19px] bg-surface">
                <GeneratorPreview
                  slug={generator.slug}
                  className="transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                />
                <span className="absolute top-3 left-3 inline-flex h-7 items-center rounded-full border border-white/70 bg-white/85 px-2.5 font-mono text-[10px] font-medium tracking-wider text-muted-foreground backdrop-blur">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              <div className="flex flex-1 flex-col px-4 pt-5 pb-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg leading-snug font-semibold tracking-tight">
                    <AppLink
                      href={`/generators/${generator.slug}`}
                      className="after:absolute after:inset-0 focus-visible:outline-none"
                    >
                      {generator.name}
                    </AppLink>
                  </h3>
                  <span
                    aria-hidden="true"
                    className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors duration-200 group-hover:border-transparent group-hover:bg-foreground group-hover:text-background"
                  >
                    <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {generator.description}
                </p>

                <p className="mt-auto flex items-center gap-2 pt-5 text-xs font-medium text-muted-foreground">
                  <span
                    className={cn("size-1.5 rounded-full", accentDot[generator.accent])}
                    aria-hidden="true"
                  />
                  {generator.category}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}
