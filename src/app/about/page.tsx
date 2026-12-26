import { PlaceholderPage } from "@/components/shared/placeholder-page";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "About",
  description:
    "SVG Studio is a free online SVG creative generator built for designers, developers, indie hackers and content creators.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <PlaceholderPage
      eyebrow="About"
      title="A small tool with a clear job"
      description="SVG Studio exists so that creating a clean, tasteful SVG graphic takes seconds instead of an afternoon in a design tool."
      badge="Planned"
      panelTitle="The story page is not written yet"
      panelDescription="This route is scaffolded. It will cover the motivation, the principles behind the generators and who builds the product."
      planned={[
        "Why SVG Studio exists and who it is for",
        "Product principles: defaults first, clean output",
        "Roadmap and how requests are prioritised",
        "Ways to contribute or get in touch",
      ]}
    />
  );
}
