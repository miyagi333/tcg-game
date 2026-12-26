import { Container } from "@/components/layout/container";
import { AppLink } from "@/components/shared/app-link";
import { Logo } from "@/components/shared/logo";
import { Separator } from "@/components/ui/separator";
import { navigation } from "@/config/navigation";
import { siteConfig } from "@/config/site";

/**
 * Responsive site footer.
 *
 * Columns stack on small screens and become a four-column grid from `md`.
 */
export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface">
      <Container className="py-14 lg:py-16">
        <div className="grid gap-10 md:grid-cols-3 lg:grid-cols-[1.4fr_repeat(3,minmax(0,1fr))] lg:gap-12">
          <div className="max-w-sm md:col-span-3 lg:col-span-1">
            <AppLink href="/" aria-label="SVG Studio home">
              <Logo />
            </AppLink>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {siteConfig.description}
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              Questions?{" "}
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                {siteConfig.contact.email}
              </a>
            </p>
          </div>

          {navigation.footer.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="text-xs font-semibold tracking-wider text-subtle-foreground uppercase">
                {column.title}
              </h2>
              <ul className="mt-4 space-y-3">
                {column.items.map((item) => (
                  <li key={item.href}>
                    <AppLink
                      href={item.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </AppLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <Separator className="my-10" />

        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-subtle-foreground">
            © {year} {siteConfig.name}. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {navigation.legal.map((item) => (
                <li key={item.href}>
                  <AppLink
                    href={item.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </AppLink>
                </li>
              ))}
            </ul>
            <ul className="flex items-center gap-4">
              {navigation.social.map((item) => (
                <li key={item.href}>
                  <AppLink
                    href={item.href}
                    aria-label={item.label}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </AppLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </footer>
  );
}
