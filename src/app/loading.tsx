import { Container } from "@/components/layout/container";

/**
 * Route-level loading state, shown while a server component tree streams.
 */
export default function Loading() {
  return (
    <Container className="py-20">
      <div className="mx-auto max-w-3xl animate-pulse space-y-4">
        <div className="h-4 w-28 rounded-full bg-surface-strong" />
        <div className="h-10 w-3/4 rounded-2xl bg-surface-strong" />
        <div className="h-4 w-full rounded-full bg-surface" />
        <div className="h-4 w-2/3 rounded-full bg-surface" />
      </div>
    </Container>
  );
}
