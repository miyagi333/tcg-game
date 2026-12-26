import { PlaceholderPage } from "@/components/shared/placeholder-page";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Licence",
  description: "How you may use graphics created with SVG Studio.",
  path: "/legal/licence",
});

export default function LicencePage() {
  return (
    <PlaceholderPage
      eyebrow="Legal"
      title="Licence"
      description="How you may use the graphics you create with SVG Studio. The final text is not written yet."
      badge="Draft"
      panelTitle="Licence text pending"
      panelDescription="This route is scaffolded. The intended position is that graphics you create are yours to use, including commercially."
      planned={[
        "Ownership of generated graphics",
        "Commercial and personal use",
        "Attribution expectations",
        "Restrictions on reselling the tool itself",
      ]}
    />
  );
}
