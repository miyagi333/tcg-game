import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { PlaceholderPanel } from "@/components/shared/placeholder-panel";

/**
 * Standard scaffold for routes that exist but are not built yet.
 *
 * Keeps every placeholder page consistent, and gives the eventual real page a
 * single component to replace.
 */
export function PlaceholderPage({
  eyebrow,
  title,
  description,
  badge,
  panelTitle,
  panelDescription,
  planned,
  children,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  badge?: string;
  panelTitle: string;
  panelDescription: string;
  planned?: string[];
  children?: React.ReactNode;
}) {
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} description={description} badge={badge} />
      <Section spacing="sm">
        <Container>
          <PlaceholderPanel title={panelTitle} description={panelDescription} planned={planned}>
            {children}
          </PlaceholderPanel>
        </Container>
      </Section>
    </>
  );
}
