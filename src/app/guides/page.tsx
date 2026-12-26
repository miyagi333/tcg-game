import { PlaceholderPage } from "@/components/shared/placeholder-page";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Guides",
  description:
    "Practical guides for using SVG in real projects — backgrounds, patterns, animations, optimisation and accessibility.",
  path: "/guides",
});

export default function GuidesPage() {
  return (
    <PlaceholderPage
      eyebrow="Guides"
      title="Practical SVG guides"
      description="Step-by-step walkthroughs for using SVG well in production interfaces."
      badge="Planned"
      panelTitle="Guides are not written yet"
      panelDescription="This route is scaffolded. Guides will be task-oriented tutorials that link straight into the relevant generator."
      planned={[
        "Backgrounds, patterns and section dividers",
        "Optimising SVG for the web",
        "Accessible SVG: titles, roles and contrast",
        "Animating SVG with CSS and motion",
      ]}
    />
  );
}
