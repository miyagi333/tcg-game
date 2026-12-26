import { PlaceholderPage } from "@/components/shared/placeholder-page";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Gallery",
  description:
    "Explore what people have made with SVG Studio — a showcase of vector graphics created with our generators.",
  path: "/gallery",
});

export default function GalleryPage() {
  return (
    <PlaceholderPage
      eyebrow="Gallery"
      title="Made with SVG Studio"
      description="A showcase of the shapes, backgrounds and patterns people have created with the generators."
      badge="Planned"
      panelTitle="Gallery is not built yet"
      panelDescription="This route is scaffolded. The gallery will render submissions as live SVG, with a link back to the exact generator state that produced them."
      planned={[
        "Live SVG thumbnails instead of rasterised previews",
        "Open any entry in the generator that created it",
        "Tag and accent filters",
        "Submit your own creation from a share link",
      ]}
    />
  );
}
