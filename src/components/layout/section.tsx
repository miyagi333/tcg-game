import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Vertical rhythm primitive. `spacing` maps to the vertical padding scale so
 * sections stay consistent across marketing pages.
 */
export function Section({
  className,
  spacing = "default",
  ...props
}: React.ComponentProps<"section"> & {
  spacing?: "none" | "sm" | "default" | "lg";
}) {
  return (
    <section
      data-slot="section"
      className={cn(
        "relative",
        spacing === "sm" && "py-10 sm:py-14",
        spacing === "default" && "py-16 sm:py-20 lg:py-24",
        spacing === "lg" && "py-20 sm:py-28 lg:py-32",
        className,
      )}
      {...props}
    />
  );
}
