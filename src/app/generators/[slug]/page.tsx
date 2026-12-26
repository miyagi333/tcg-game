import { notFound } from "next/navigation";

import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { GeneratorEditor } from "@/components/editor/generator-editor";
import { AccentSwatch } from "@/components/shared/accent-swatch";
import { AppLink } from "@/components/shared/app-link";
import { PlaceholderPanel } from "@/components/shared/placeholder-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { generatorCategories, generators, getGenerator } from "@/config/generators";
import { GENERATOR_IDS } from "@/engine";
import { createMetadata } from "@/lib/metadata";

/**
 * Pre-render every generator detail page at build time. The registry is static,
 * so all routes are statically generated.
 */
export function generateStaticParams() {
  return generators.map((generator) => ({ slug: generator.slug }));
}

export async function generateMetadata({ params }: PageProps<"/generators/[slug]">) {
  const { slug } = await params;
  const generator = getGenerator(slug);

  if (!generator) {
    return createMetadata({
      title: "Generator not found",
      description: "This generator does not exist in the SVG Studio registry.",
      path: `/generators/${slug}`,
      noIndex: true,
    });
  }

  return createMetadata({
    title: generator.name,
    description: generator.description,
    path: `/generators/${generator.slug}`,
    keywords: [generator.name, ...generator.tags.map((tag) => `${tag} SVG`)],
  });
}

export default async function GeneratorDetailPage({ params }: PageProps<"/generators/[slug]">) {
  const { slug } = await params;
  const generator = getGenerator(slug);

  if (!generator) {
    notFound();
  }

  const category = generatorCategories.find((item) => item.value === generator.category);
  const engineId =
    generator.status === "available"
      ? GENERATOR_IDS.find((id) => id === generator.slug)
      : undefined;

  return (
    <>
      <PageHeader
        eyebrow={category?.label ?? "Generator"}
        title={
          <span className="inline-flex items-center gap-3">
            <AccentSwatch accent={generator.accent} variant="tile" className="size-10" />
            {generator.name}
          </span>
        }
        description={generator.description}
        badge={generator.status === "available" ? "Available" : "Planned"}
        actions={
          generator.status === "available" ? (
            <Button asChild variant="outline">
              <AppLink href="/generators">All generators</AppLink>
            </Button>
          ) : (
            <>
              <Button asChild>
                <AppLink href="/generators">All generators</AppLink>
              </Button>
              <Button asChild variant="outline">
                <AppLink href="/contact">Request early access</AppLink>
              </Button>
            </>
          )
        }
      />

      {engineId ? (
        <Section spacing="sm">
          <Container>
            <GeneratorEditor id={engineId} />
          </Container>
        </Section>
      ) : (
        <Section spacing="sm">
          <Container>
            <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
              <PlaceholderPanel
                title="Editor coming soon"
                description="The interactive canvas for this generator is not implemented yet. The route, metadata and registry entry are in place."
                status={generator.status}
                planned={generator.plannedFeatures}
              />

              <Card>
                <CardHeader>
                  <CardTitle>Details</CardTitle>
                  <CardDescription>Registry metadata for this generator.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div>
                    <h3 className="text-xs font-semibold tracking-wider text-subtle-foreground uppercase">
                      Exports
                    </h3>
                    <ul className="mt-2.5 flex flex-wrap gap-1.5">
                      {generator.outputs.map((output) => (
                        <li key={output}>
                          <Badge variant="outline">{output.toUpperCase()}</Badge>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold tracking-wider text-subtle-foreground uppercase">
                      Tags
                    </h3>
                    <ul className="mt-2.5 flex flex-wrap gap-1.5">
                      {generator.tags.map((tag) => (
                        <li key={tag}>
                          <Badge variant="neutral">{tag}</Badge>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold tracking-wider text-subtle-foreground uppercase">
                      Route
                    </h3>
                    <p className="mt-2.5 font-mono text-sm text-muted-foreground">
                      /generators/{generator.slug}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </Container>
        </Section>
      )}
    </>
  );
}
