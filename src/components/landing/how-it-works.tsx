import { ArrowRight } from "lucide-react";

import { Container } from "@/components/layout/container";
import { AppLink } from "@/components/shared/app-link";

const steps = [
  {
    number: "01",
    title: "Choose a generator.",
    description:
      "Start with blobs, waves, gradients or patterns. Every tool opens with a considered preset instead of a blank canvas.",
    chip: "border-brand-purple/15 bg-brand-purple-soft text-brand-purple",
  },
  {
    number: "02",
    title: "Customize your design.",
    description:
      "Tune colours, complexity, curves and spacing with live controls. The canvas and the code update as you go.",
    chip: "border-brand-blue/15 bg-brand-blue-soft text-brand-blue-ink",
  },
  {
    number: "03",
    title: "Download or share.",
    description:
      "Export clean SVG, PNG or React code in one click — ready for your website, deck or product, with nothing to install.",
    chip: "border-brand-coral/15 bg-brand-coral-soft text-brand-coral-ink",
  },
];

/**
 * Three-step workflow strip. Sits on the soft neutral surface so it reads as a
 * quieter beat between the generator grid and the community showcase.
 */
export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="border-y border-border/70 bg-surface"
    >
      <Container className="py-16 sm:py-20 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.55fr)] lg:gap-16">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-brand-blue-ink uppercase">
              How it works
            </p>
            <h2
              id="how-it-works-heading"
              className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              From idea to export in three steps.
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
              No design software, no sign-up, no file wrangling. Pick a tool, make it yours, take
              the vector with you.
            </p>
            <AppLink
              href="/generators"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 hover:underline"
            >
              Browse all generators
              <ArrowRight className="size-4" aria-hidden="true" />
            </AppLink>
          </div>

          <ol className="relative grid gap-10 md:grid-cols-3 md:gap-6">
            <span
              aria-hidden="true"
              className="absolute top-5 right-[calc((100%_-_3rem)/3_-_1.45rem)] left-0 hidden h-px bg-border md:block"
            />
            {steps.map((step) => (
              <li key={step.number} className="relative">
                <span
                  className={`relative inline-flex h-10 items-center rounded-full border px-4 font-mono text-xs font-semibold tracking-wider ${step.chip}`}
                >
                  {step.number}
                </span>
                <h3 className="mt-5 text-lg font-semibold tracking-tight">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
