import { PlaceholderPage } from "@/components/shared/placeholder-page";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Blog",
  description:
    "Articles on SVG craft, vector design techniques and product updates from the SVG Studio team.",
  path: "/blog",
});

export default function BlogPage() {
  return (
    <PlaceholderPage
      eyebrow="Blog"
      title="Notes on vector craft"
      description="Articles on SVG techniques, design systems and product updates."
      badge="Planned"
      panelTitle="No posts yet"
      panelDescription="This route is scaffolded. Posts will live in a content collection with MDX, tags and an RSS feed."
      planned={[
        "MDX content collection with frontmatter validation",
        "Tag pages and reading time",
        "RSS feed and Open Graph images per post",
        "Draft previews",
      ]}
    />
  );
}
