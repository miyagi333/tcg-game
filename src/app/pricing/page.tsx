import { Check } from "lucide-react";

import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { AppLink } from "@/components/shared/app-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Pricing",
  description:
    "SVG Studio is free to use. Every generator, every export format, no account required. A Pro tier is planned for teams.",
  path: "/pricing",
});

const tiers = [
  {
    name: "Free",
    price: "$0",
    cadence: "forever",
    description: "Everything you need to create and export SVG graphics.",
    highlighted: true,
    features: [
      "All generators, no account required",
      "SVG, PNG, CSS and React export",
      "Shareable links to your work",
      "Commercial use permitted",
    ],
    cta: { label: "Browse generators", href: "/generators" },
  },
  {
    name: "Pro",
    price: "TBD",
    cadence: "planned",
    description: "For teams that need shared presets, branding and higher limits.",
    highlighted: false,
    features: [
      "Saved presets and team libraries",
      "Brand palettes and design tokens",
      "Batch export and API access",
      "Priority generator requests",
    ],
    cta: { label: "Join the waitlist", href: "/contact" },
  },
];

export default function PricingPage() {
  return (
    <>
      <PageHeader
        align="center"
        eyebrow="Pricing"
        title="Free to create. Always."
        description="SVG Studio is a free tool. No sign-up, no watermarks, no export limits. A Pro tier for teams is on the roadmap."
        badge="Planned"
      />

      <Section spacing="sm">
        <Container size="narrow">
          <div className="grid gap-6 md:grid-cols-2">
            {tiers.map((tier) => (
              <Card
                key={tier.name}
                className={
                  tier.highlighted
                    ? "border-brand-purple/30 shadow-md"
                    : "border-dashed bg-surface/60"
                }
              >
                <CardHeader className="gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle>{tier.name}</CardTitle>
                    {tier.highlighted ? (
                      <Badge variant="purple">Current</Badge>
                    ) : (
                      <Badge>Planned</Badge>
                    )}
                  </div>
                  <p className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-semibold tracking-tight">{tier.price}</span>
                    <span className="text-sm text-muted-foreground">/ {tier.cadence}</span>
                  </p>
                  <CardDescription>{tier.description}</CardDescription>
                </CardHeader>

                <CardContent className="flex flex-1 flex-col gap-6">
                  <ul className="space-y-3">
                    {tier.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-sm text-muted-foreground"
                      >
                        <Check
                          className="mt-0.5 size-4 shrink-0 text-brand-purple"
                          aria-hidden="true"
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <Button
                    asChild
                    variant={tier.highlighted ? "primary" : "outline"}
                    className="mt-auto w-full"
                  >
                    <AppLink href={tier.cta.href}>{tier.cta.label}</AppLink>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <p className="mt-8 text-center text-sm text-subtle-foreground">
            Pricing is indicative only — this page is a scaffold and no billing exists yet.
          </p>
        </Container>
      </Section>
    </>
  );
}
