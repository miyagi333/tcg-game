import { PlaceholderPage } from "@/components/shared/placeholder-page";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Privacy policy",
  description: "How SVG Studio handles data, cookies and analytics.",
  path: "/legal/privacy",
});

export default function PrivacyPage() {
  return (
    <PlaceholderPage
      eyebrow="Legal"
      title="Privacy policy"
      description="How SVG Studio handles your data. The final policy text is not written yet."
      badge="Draft"
      panelTitle="Policy text pending"
      panelDescription="This route is scaffolded so the legal URLs resolve. Replace with reviewed policy content before launch."
      planned={[
        "What data is collected and why",
        "Cookies and analytics providers",
        "Data retention and deletion",
        "Contact for privacy enquiries",
      ]}
    />
  );
}
