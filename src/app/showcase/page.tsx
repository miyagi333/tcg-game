import { ArrowRight, ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { AppLink } from "@/components/shared/app-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { generators } from "@/config/generators";
import { STYLES } from "@/engine";
import { createMetadata } from "@/lib/metadata";
import { buildShowcase, SHOWCASE_SEEDS } from "@/lib/showcase";

export const metadata = createMetadata({
  title: "Style showcase",
  description:
    "Browse every SVG Studio generator in six art-directed styles — Minimal, Vibrant, Futuristic, Organic, Retro and Luxury — rendered live from curated presets.",
  path: "/showcase",
});

function StyleGuide() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {STYLES.map((item) => (
        <div
          key={item.id}
          className="flex items-start gap-3 rounded-2xl border border-border bg-card p-3.5"
        >
          <span className="mt-0.5 flex shrink-0 flex-col gap-0.5" aria-hidden="true">
            {item.swatches.map((swatch, index) => (
              <span
                key={index}
                className="size-3 rounded-full ring-1 ring-black/10"
                style={{ backgroundColor: swatch }}
              />
            ))}
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold tracking-tight">{item.name}</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{item.tagline}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ShowcasePage() {
  const sections = buildShowcase();

  return (
    <>
      <PageHeader
        eyebrow="Showcase"
        title="Art-directed, out of the box"
        badge={`${generators.filter((item) => item.status === "available").length * STYLES.length} curated presets`}
        description="Every generator ships with six complete style presets. The same seed and configuration always produce the same artwork — these examples are generated live at build time, with no hand-drawn samples."
        actions={
          <Button asChild>
            <AppLink href="/generators">
              Open a generator
              <ArrowRight />
            </AppLink>
          </Button>
        }
      >
        <div className="mt-10">
          <StyleGuide />
        </div>
      </PageHeader>

      <Section spacing="sm">
        <Container>
          {sections.map((section, sectionIndex) => {
            const generator = generators.find((item) => item.slug === section.generator);
            const title = generator?.name ?? section.generator;
            return (
              <section
                key={section.generator}
                id={section.generator}
                aria-labelledby={`showcase-${section.generator}`}
                className="mb-16 scroll-mt-24 border-b border-border pb-16 last:mb-0 last:border-b-0 last:pb-0"
              >
                <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                  <div className="max-w-2xl">
                    <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-subtle-foreground uppercase">
                      {String(sectionIndex + 1).padStart(2, "0")} /{" "}
                      {String(sections.length).padStart(2, "0")}
                    </p>
                    <h2
                      id={`showcase-${section.generator}`}
                      className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
                    >
                      {title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {generator?.description}
                    </p>
                  </div>
                  <Button asChild variant="outline" size="sm" className="w-fit">
                    <AppLink href={`/generators/${section.generator}`}>
                      Open generator
                      <ArrowUpRight />
                    </AppLink>
                  </Button>
                </div>

                <div className="mt-8 grid gap-5 lg:grid-cols-2 2xl:grid-cols-3">
                  {section.cards.map((card) => {
                    const [hero, ...more] = card.previews;
                    if (!hero) {
                      return null;
                    }
                    return (
                      <article
                        key={`${card.generator}-${card.style}`}
                        className="flex flex-col rounded-[26px] border border-border bg-card p-2 shadow-xs transition-[border-color,box-shadow] duration-200 hover:border-foreground/10 hover:shadow-md"
                      >
                        <div className="relative aspect-[3/2] overflow-hidden rounded-[19px] bg-surface [&>svg]:block [&>svg]:size-full">
                          <div
                            className="size-full [&>svg]:block [&>svg]:size-full"
                            // Engine markup is generated from Zod-validated presets.
                            dangerouslySetInnerHTML={{ __html: hero.svg }}
                          />
                          <span className="absolute top-3 left-3 inline-flex h-7 items-center rounded-full border border-white/60 bg-white/85 px-2.5 font-mono text-[10px] font-medium tracking-wider text-muted-foreground backdrop-blur">
                            seed: {hero.seed}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2">
                          {more.map((preview) => (
                            <div
                              key={preview.seed}
                              className="relative aspect-[3/2] overflow-hidden rounded-[14px] border border-border bg-surface [&>svg]:block [&>svg]:size-full"
                            >
                              <div
                                className="size-full"
                                // Engine markup is generated from Zod-validated presets.
                                dangerouslySetInnerHTML={{ __html: preview.svg }}
                              />
                              <span className="pointer-events-none absolute right-2 bottom-2 rounded-full bg-white/80 px-2 py-0.5 font-mono text-[9px] text-muted-foreground backdrop-blur">
                                {preview.seed}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-1 flex-col px-3 pt-4 pb-3">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="text-base font-semibold tracking-tight">
                                {card.name}
                              </h3>
                              <p className="mt-0.5 text-xs font-medium text-brand-purple">
                                {card.tagline}
                              </p>
                            </div>
                            <span
                              className="mt-0.5 flex shrink-0 items-center gap-0.5"
                              aria-hidden="true"
                            >
                              {card.swatches.map((swatch, index) => (
                                <span
                                  key={index}
                                  className="size-4 rounded-full ring-1 ring-black/10"
                                  style={{ backgroundColor: swatch }}
                                />
                              ))}
                            </span>
                          </div>
                          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                            {card.description}
                          </p>
                          <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                            <Badge variant="neutral" className="font-mono font-normal">
                              {SHOWCASE_SEEDS.length} seeds
                            </Badge>
                            <AppLink
                              href={`/generators/${card.generator}`}
                              className="inline-flex items-center gap-1 text-xs font-medium text-foreground transition-colors hover:text-brand-purple"
                            >
                              Customise
                              <ArrowUpRight className="size-3.5" aria-hidden="true" />
                            </AppLink>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </Container>
      </Section>
    </>
  );
}
