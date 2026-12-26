import { PlaceholderPage } from "@/components/shared/placeholder-page";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Documentation",
  description:
    "SVG Studio documentation — how to use the generators, export formats, embedding guides and the planned API reference.",
  path: "/docs",
});

export default function DocsPage() {
  return (
    <PlaceholderPage
      eyebrow="Docs"
      title="Documentation"
      description="Guides for using the generators, understanding the export formats and embedding SVG Studio output in your projects."
      badge="Planned"
      panelTitle="Documentation is not written yet"
      panelDescription="This route is scaffolded. Docs will be MDX content with a sidebar, search and an API reference."
      planned={[
        "Getting started and generator walkthroughs",
        "Export format reference (SVG, PNG, CSS, React)",
        "Embedding, theming and accessibility guidance",
        "API reference for the planned Pro tier",
      ]}
    />
  );
}
