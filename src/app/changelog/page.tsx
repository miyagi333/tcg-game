import { PlaceholderPage } from "@/components/shared/placeholder-page";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Changelog",
  description: "What shipped in SVG Studio — new generators, export improvements and fixes.",
  path: "/changelog",
});

export default function ChangelogPage() {
  return (
    <PlaceholderPage
      eyebrow="Changelog"
      title="What shipped"
      description="A running record of new generators, export improvements and fixes."
      badge="Planned"
      panelTitle="No releases yet"
      panelDescription="This route is scaffolded. Entries will be dated releases, newest first, sourced from a validated content file."
      planned={[
        "Dated release entries with categories",
        "Links to the generators each release touched",
        "RSS feed",
        "Subscribe to updates",
      ]}
    />
  );
}
