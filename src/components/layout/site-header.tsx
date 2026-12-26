import { ArrowRight } from "lucide-react";

import { DesktopNav } from "@/components/layout/desktop-nav";
import { MobileNav } from "@/components/layout/mobile-nav";
import { AppLink } from "@/components/shared/app-link";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { navigation } from "@/config/navigation";

/**
 * Sticky, translucent site header.
 *
 * Desktop shows inline navigation; below `lg` it collapses into the drawer in
 * `MobileNav`. The header itself is a server component — only the navigation
 * islands ship client-side behaviour.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <Container className="flex h-16 items-center justify-between gap-4">
        <AppLink
          href="/"
          aria-label="SVG Studio home"
          className="rounded-full focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
        >
          <Logo />
        </AppLink>

        <nav aria-label="Main" className="hidden lg:flex">
          <DesktopNav items={navigation.primary} />
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <AppLink href="/generators">
              Start Creating
              <ArrowRight />
            </AppLink>
          </Button>
          <MobileNav />
        </div>
      </Container>
    </header>
  );
}
