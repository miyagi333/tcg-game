import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { siteConfig } from "@/config/site";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Contact",
  description:
    "Get in touch with the SVG Studio team — request a generator, report a bug or ask about the roadmap.",
  path: "/contact",
});

const channels = [
  {
    title: "General enquiries",
    description: "Questions, ideas and everything else.",
    value: siteConfig.contact.email,
    href: `mailto:${siteConfig.contact.email}`,
  },
  {
    title: "Support",
    description: "Something broken or behaving unexpectedly?",
    value: siteConfig.contact.support,
    href: `mailto:${siteConfig.contact.support}`,
  },
  {
    title: "Issues & requests",
    description: "Bug reports and generator requests on GitHub.",
    value: "github.com/svg-studio/svg-studio",
    href: siteConfig.repository ?? "https://github.com/svg-studio/svg-studio",
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Get in touch"
        description="Request a generator, report a problem or tell us what you are building. A contact form is planned — email works today."
        badge="Planned"
      />

      <Section spacing="sm">
        <Container size="narrow">
          <div className="grid gap-6 sm:grid-cols-3">
            {channels.map((channel) => (
              <Card key={channel.title}>
                <CardHeader className="gap-2">
                  <CardTitle className="text-base">{channel.title}</CardTitle>
                  <CardDescription>{channel.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <a
                    href={channel.href}
                    className="text-sm font-medium break-all text-primary underline-offset-4 hover:underline"
                    {...(channel.href.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    {channel.value}
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </Section>
    </>
  );
}
