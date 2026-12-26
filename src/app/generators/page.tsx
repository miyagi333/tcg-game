import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { GeneratorCard } from "@/components/shared/generator-card";
import { Badge } from "@/components/ui/badge";
import { generatorCategories, generators } from "@/config/generators";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "SVG generators",
  description:
    "Browse every SVG Studio generator — blobs, gradients, Pattern Studio patterns, waves, grids, icons, charts and abstract compositions.",
  path: "/generators",
});

export default function GeneratorsPage() {
  const availableCount = generators.filter((generator) => generator.status === "available").length;

  return (
    <>
      <PageHeader
        eyebrow="Generators"
        title="Every SVG tool in one place"
        description="Four focused tools are live — Blob, Wave, Gradient and Pattern Studio — each with live controls, reproducible seeds and clean SVG and PNG export. More generators are on the roadmap."
        badge={`${availableCount} available`}
      />

      <Section spacing="sm">
        <Container>
          <div className="mb-8 flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">Categories:</span>
            {generatorCategories.map((category) => (
              <Badge key={category.value} variant="outline">
                {category.label}
              </Badge>
            ))}
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {generators.map((generator) => (
              <GeneratorCard key={generator.slug} generator={generator} />
            ))}
          </div>
        </Container>
      </Section>
    </>
  );
}
