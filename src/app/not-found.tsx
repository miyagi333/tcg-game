import { Container } from "@/components/layout/container";
import { AppLink } from "@/components/shared/app-link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="border-b border-border bg-hero-glow">
      <Container className="flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <p className="font-mono text-sm font-medium text-brand-purple">404</p>
        <h1 className="mt-4 text-display-sm font-semibold tracking-tight">
          This page does not exist
        </h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
          The link may be outdated, or the page has not been built yet. The generators index is a
          good place to continue.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg">
            <AppLink href="/">Back home</AppLink>
          </Button>
          <Button asChild variant="outline" size="lg">
            <AppLink href="/generators">Browse generators</AppLink>
          </Button>
        </div>
      </Container>
    </div>
  );
}
