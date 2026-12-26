"use client";

import { ChevronRight, Menu } from "lucide-react";
import { usePathname } from "next/navigation";

import { AppLink } from "@/components/shared/app-link";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { navigation } from "@/config/navigation";
import type { NavLink as NavLinkItem } from "@/schemas/navigation";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/store/ui-store";

/**
 * Mobile navigation drawer.
 *
 * Open state lives in the Zustand UI store so any component (for example a
 * future command menu) can close or toggle it without prop drilling.
 */
export function MobileNav() {
  const pathname = usePathname();
  const isOpen = useUiStore((state) => state.isMobileNavOpen);
  const setOpen = useUiStore((state) => state.setMobileNavOpen);

  const renderLink = (item: NavLinkItem) => {
    const isActive = item.href === "/" ? pathname === item.href : pathname.startsWith(item.href);

    return (
      <AppLink
        key={item.href}
        href={item.href}
        onClick={() => setOpen(false)}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "group flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 transition-colors",
          isActive ? "bg-surface-strong" : "hover:bg-surface",
        )}
      >
        <span className="flex flex-col gap-0.5">
          <span
            className={cn(
              "text-base font-medium",
              isActive ? "text-foreground" : "text-foreground/90",
            )}
          >
            {item.label}
          </span>
          {item.description ? (
            <span className="text-sm text-muted-foreground">{item.description}</span>
          ) : null}
        </span>
        <ChevronRight
          className="size-4 shrink-0 text-subtle-foreground transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </AppLink>
    );
  };

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="lg:hidden" aria-label="Open navigation">
          <Menu />
        </Button>
      </SheetTrigger>

      <SheetContent aria-label="Mobile navigation">
        <SheetHeader className="pr-14">
          <SheetTitle asChild>
            <div>
              <Logo />
            </div>
          </SheetTitle>
          <SheetDescription>Free SVG tools for designers and developers.</SheetDescription>
        </SheetHeader>

        <nav aria-label="Mobile" className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-4">
          {navigation.primary.map((item) =>
            item.items ? (
              <div key={item.label} className="flex flex-col gap-0.5 pt-2">
                <p className="px-4 pt-2 pb-1.5 text-xs font-semibold tracking-[0.14em] text-subtle-foreground uppercase">
                  {item.label}
                </p>
                {item.items.map((child) => renderLink(child))}
              </div>
            ) : (
              renderLink(item)
            ),
          )}
        </nav>

        <div className="flex flex-col gap-3 border-t border-border p-6">
          <Button asChild size="lg">
            <AppLink href="/generators" onClick={() => setOpen(false)}>
              Start Creating
            </AppLink>
          </Button>
          <Button asChild variant="outline" size="lg">
            <AppLink href="/pricing" onClick={() => setOpen(false)}>
              View pricing
            </AppLink>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
