import { ArrowUpRight, Plus } from "lucide-react";

import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { CommunityArt, type CommunityArtVariant } from "@/components/landing/community-art";
import { AppLink } from "@/components/shared/app-link";
import { Button } from "@/components/ui/button";

const tiles: { variant: CommunityArtVariant; className: string }[] = [
  { variant: "sunburst", className: "col-span-2 row-span-2" },
  { variant: "ribbons", className: "col-span-1 row-span-1" },
  { variant: "blocks", className: "col-span-1 row-span-1" },
  { variant: "bloom", className: "col-span-1 row-span-1" },
];

/**
 * Community showcase — an honest placeholder for the future gallery. The
 * artwork tiles are original SVGs standing in for real submissions, with a
 * clear note and a submission slot that hints at what goes here next.
 */
export function CommunityShowcase() {
  return (
    <Section aria-labelledby="community-heading" className="overflow-hidden">
      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-brand-coral-ink uppercase">
              Community showcase
            </p>
            <h2
              id="community-heading"
              className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              Made with SVG Studio.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              A growing wall of blobs, waves, gradients and patterns from designers, developers and
              makers. The gallery is just getting started — here is a taste of what belongs here.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <AppLink href="/gallery">
                Visit the gallery
                <ArrowUpRight />
              </AppLink>
            </Button>
            <Button asChild variant="outline">
              <AppLink href="/contact">Submit your work</AppLink>
            </Button>
          </div>
        </div>

        <div className="mt-10 grid auto-rows-[9.5rem] grid-cols-2 gap-4 sm:auto-rows-[10.5rem] md:auto-rows-[9.5rem] md:grid-cols-4 lg:mt-12 lg:auto-rows-[12rem]">
          {tiles.map((tile) => (
            <div
              key={tile.variant}
              className={`group relative overflow-hidden rounded-[24px] border border-border/80 bg-surface ${tile.className}`}
            >
              <CommunityArt
                variant={tile.variant}
                className="transition-transform duration-500 ease-out group-hover:scale-[1.035]"
              />
            </div>
          ))}

          <AppLink
            href="/contact"
            className="group flex flex-col justify-between rounded-[24px] border border-dashed border-border bg-surface p-4 transition-colors hover:border-brand-purple/40 hover:bg-brand-purple-soft/50 sm:p-5"
          >
            <span
              aria-hidden="true"
              className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors group-hover:border-brand-purple/30 group-hover:text-brand-purple"
            >
              <Plus className="size-4" />
            </span>
            <span className="flex flex-col gap-1">
              <span className="flex items-center justify-between gap-2 text-base font-semibold tracking-tight text-foreground">
                Your creation here.
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 text-subtle-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                />
              </span>
              <span className="text-sm leading-relaxed text-muted-foreground">
                Submissions open soon.
              </span>
            </span>
          </AppLink>
        </div>

        <p className="mt-5 text-sm text-subtle-foreground">
          Community showcase placeholder — real submissions will appear here when the gallery opens.
        </p>
      </Container>
    </Section>
  );
}
