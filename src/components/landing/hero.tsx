import { ArrowDown, ArrowRight, Download } from "lucide-react";

import { HeroArt } from "@/components/landing/hero-art";
import { Container } from "@/components/layout/container";
import { AppLink } from "@/components/shared/app-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const palette = [
  { hex: "7C3AED", dot: "bg-brand-purple" },
  { hex: "2F6BFF", dot: "bg-brand-blue" },
  { hex: "FF6B57", dot: "bg-brand-coral" },
];

/**
 * Landing page hero: editorial two-column copy grid above a large, framed
 * artwork preview. The frame borrows the chrome of a design tool (file name,
 * artboard size, palette) to make the product's purpose obvious at a glance.
 */
export function Hero() {
  return (
    <section className="relative overflow-hidden" aria-labelledby="hero-heading">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-hero-glow" />
        <div className="absolute inset-x-0 top-0 h-[34rem] bg-grid-subtle [mask-image:linear-gradient(to_bottom,black,transparent)] opacity-50" />
      </div>

      <Container className="relative pt-14 sm:pt-20 lg:pt-24">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-8">
            <Badge
              variant="purple"
              className="gap-2 border border-brand-purple/10 px-3 py-1 text-xs"
            >
              <span className="size-1.5 rounded-full bg-brand-purple" aria-hidden="true" />
              Free forever · No sign-up
            </Badge>

            <h1
              id="hero-heading"
              className="mt-6 text-[2.7rem] leading-[0.98] font-semibold tracking-[-0.045em] text-balance sm:text-6xl lg:text-7xl xl:text-[5.25rem]"
            >
              Create Stunning <span className="text-gradient-brand">SVG Graphics</span> in Seconds
            </h1>
          </div>

          <div className="lg:col-span-4 lg:pb-1.5">
            <p className="max-w-md text-lg leading-relaxed text-muted-foreground">
              Generate beautiful blobs, waves, gradients and patterns. Customize, download and
              share.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <Button asChild size="lg">
                <AppLink href="/generators">
                  Start Creating
                  <ArrowRight />
                </AppLink>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href="#generators">
                  Explore Generators
                  <ArrowDown />
                </a>
              </Button>
            </div>

            <p className="mt-4 text-sm text-subtle-foreground">
              No account needed. Export SVG, PNG or React.
            </p>
          </div>
        </div>
      </Container>

      <Container className="relative pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-16 lg:pb-24">
        <HeroPreview />
      </Container>
    </section>
  );
}

function HeroPreview() {
  return (
    <div className="relative mx-auto max-w-6xl">
      {/* Soft brand glow behind the artboard */}
      <div
        aria-hidden="true"
        className="absolute -inset-x-6 top-10 -bottom-6 -z-10 rounded-[3rem] bg-[radial-gradient(60%_65%_at_50%_50%,rgb(124_58_237/0.16),rgb(47_107_255/0.1)_48%,transparent_78%)] blur-2xl sm:-inset-x-12"
      />

      <div className="relative overflow-hidden rounded-[22px] border border-border/90 bg-card p-1.5 shadow-[0_36px_80px_-36px_rgb(24_16_60/0.35),0_12px_28px_-18px_rgb(24_16_60/0.18)] sm:rounded-[30px] sm:p-2">
        <div
          aria-hidden="true"
          className="flex h-10 items-center justify-between gap-3 rounded-t-[16px] border-b border-border/60 bg-surface/80 px-3 sm:h-11 sm:rounded-t-[22px] sm:px-4"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-brand-purple" />
              <span className="size-2.5 rounded-full bg-brand-blue" />
              <span className="size-2.5 rounded-full bg-brand-coral" />
            </span>
            <span className="h-4 w-px bg-border" />
            <span className="font-mono text-[11px] text-muted-foreground sm:text-xs">
              hero-blob.svg
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-[11px] text-subtle-foreground sm:inline">
              1200 × 720
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-foreground">
              <Download className="size-3" />
              SVG
            </span>
          </div>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-[15px] sm:aspect-[16/10] sm:rounded-[21px] lg:aspect-[16/9]">
          <HeroArt />

          <div
            aria-hidden="true"
            className="absolute top-4 left-4 hidden items-center gap-2 rounded-full border border-border/70 bg-white/85 px-3 py-1.5 text-xs font-medium text-foreground shadow-xs backdrop-blur sm:inline-flex"
          >
            <span className="size-2 rounded-full bg-brand-purple" />
            Blob
            <span className="font-normal text-subtle-foreground">· 5 nodes</span>
          </div>

          <div
            aria-hidden="true"
            className="absolute right-4 bottom-4 hidden items-center gap-3 rounded-2xl border border-border/70 bg-white/90 p-2 pr-3.5 shadow-sm backdrop-blur lg:flex"
          >
            <span className="pl-1.5 text-[10px] font-semibold tracking-[0.14em] text-subtle-foreground uppercase">
              Palette
            </span>
            {palette.map((swatch) => (
              <span key={swatch.hex} className="inline-flex items-center gap-1.5">
                <span className={cn("size-3 rounded-full ring-1 ring-black/5", swatch.dot)} />
                <span className="font-mono text-[10px] text-muted-foreground">#{swatch.hex}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
