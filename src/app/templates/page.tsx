import { PlaceholderPage } from "@/components/shared/placeholder-page";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Templates",
  description:
    "Ready-made SVG starting points — hero backgrounds, card covers, social graphics and section dividers you can tune in any generator.",
  path: "/templates",
});

export default function TemplatesPage() {
  return (
    <PlaceholderPage
      eyebrow="Templates"
      title="Start from something good"
      description="Curated SVG starting points that open directly in a generator, so you never face a blank canvas."
      badge="Planned"
      panelTitle="Template library is not built yet"
      panelDescription="This route is scaffolded. Templates will be data-driven entries that deep-link into a generator with prefilled parameters."
      planned={[
        "Filterable library by category, aspect ratio and accent",
        "Deep links that open a generator with preset parameters",
        "Preview thumbnails rendered from the same SVG source",
        "Community submissions with moderation",
      ]}
    />
  );
}
