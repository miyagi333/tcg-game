import { PlaceholderPage } from "@/components/shared/placeholder-page";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Terms of service",
  description: "The terms that apply when you use SVG Studio.",
  path: "/legal/terms",
});

export default function TermsPage() {
  return (
    <PlaceholderPage
      eyebrow="Legal"
      title="Terms of service"
      description="The terms that apply when you use SVG Studio. The final text is not written yet."
      badge="Draft"
      panelTitle="Terms text pending"
      panelDescription="This route is scaffolded so the legal URLs resolve. Replace with reviewed terms before launch."
      planned={[
        "Acceptable use",
        "Ownership of generated graphics",
        "Service availability and changes",
        "Limitation of liability",
      ]}
    />
  );
}
