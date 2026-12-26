import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Horizontal layout primitive.
 *
 * One max-width and one gutter for the whole app, so every page lines up
 * without repeating padding classes.
 */
export function Container({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & {
  size?: "default" | "narrow" | "wide";
}) {
  return (
    <div
      data-slot="container"
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        size === "narrow" && "max-w-3xl",
        size === "default" && "max-w-7xl",
        size === "wide" && "max-w-[88rem]",
        className,
      )}
      {...props}
    />
  );
}
