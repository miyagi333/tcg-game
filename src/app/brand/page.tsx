import { PlaceholderPage } from "@/components/shared/placeholder-page";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Brand kit",
  description: "SVG Studio brand assets — logo files, colour tokens and typography guidance.",
  path: "/brand",
});

export default function BrandPage() {
  return (
    <PlaceholderPage
      eyebrow="Brand"
      title="Brand kit"
      description="Logo files, colour tokens and usage guidance for SVG Studio."
      badge="Planned"
      panelTitle="Brand assets are not published yet"
      panelDescription="This route is scaffolded. It will host downloadable logo files and the exact colour and type tokens used across the product."
      planned={[
        "Logo mark and wordmark in SVG and PNG",
        "Colour tokens: purple, blue, coral and neutrals",
        "Typography guidance",
        "Usage rules and press contact",
      ]}
    />
  );
}
