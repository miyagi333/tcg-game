"use client";

import { useEffect } from "react";

import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="border-b border-border">
      <Container className="flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <p className="font-mono text-sm font-medium text-brand-coral">Error</p>
        <h1 className="mt-4 text-display-sm font-semibold tracking-tight">Something went wrong</h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
          An unexpected error occurred while rendering this page. Retrying often resolves it.
        </p>
        {error.digest ? (
          <p className="mt-3 font-mono text-xs text-subtle-foreground">Reference: {error.digest}</p>
        ) : null}
        <div className="mt-8">
          <Button size="lg" onClick={reset}>
            Try again
          </Button>
        </div>
      </Container>
    </div>
  );
}
