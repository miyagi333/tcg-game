import { PlaceholderPage } from "@/components/shared/placeholder-page";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "FAQ",
  description:
    "Frequently asked questions about SVG Studio — pricing, exports, licensing, browser support and privacy.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <PlaceholderPage
      eyebrow="FAQ"
      title="Frequently asked questions"
      description="Short answers about cost, exports, licensing and how the tools work."
      badge="Planned"
      panelTitle="FAQ content is not written yet"
      panelDescription="This route is scaffolded. Questions will be rendered from a validated data file with accessible disclosure sections."
      planned={[
        "Is SVG Studio really free?",
        "Can I use exported graphics commercially?",
        "Which export formats are supported?",
        "Do you store the graphics I create?",
      ]}
    />
  );
}
