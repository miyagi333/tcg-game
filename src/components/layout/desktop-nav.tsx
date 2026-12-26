"use client";

import { ArrowUpRight, ChevronDown } from "lucide-react";
import { usePathname } from "next/navigation";

import { AppLink } from "@/components/shared/app-link";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import type { NavItem } from "@/schemas/navigation";
import { cn } from "@/lib/utils";

/**
 * Desktop primary navigation.
 *
 * Plain items render as links; items with `children` become an accessible
 * Radix dropdown menu. Marked `"use client"` only for `usePathname`.
 */
export function DesktopNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <NavigationMenu>
      <NavigationMenuList>
        {items.map((item) =>
          item.items ? (
            <NavigationMenuItem key={item.label}>
              <NavigationMenuTrigger
                className={cn(
                  "h-auto px-3.5 py-2",
                  item.items.some((child) => pathname.startsWith(child.href))
                    ? "bg-surface-strong text-foreground"
                    : "text-muted-foreground hover:bg-surface hover:text-foreground",
                )}
              >
                {item.label}
                <ChevronDown
                  className="size-3.5 transition-transform duration-200 group-data-[state=open]:rotate-180"
                  aria-hidden="true"
                />
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-[21rem] gap-0.5 p-2">
                  {item.items.map((child) => (
                    <li key={child.href}>
                      <NavigationMenuLink asChild>
                        <AppLink
                          href={child.href}
                          className="group flex items-start justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors outline-none hover:bg-surface focus-visible:bg-surface"
                        >
                          <span className="flex flex-col gap-0.5">
                            <span className="text-sm font-medium text-foreground">
                              {child.label}
                            </span>
                            {child.description ? (
                              <span className="text-xs leading-relaxed text-muted-foreground">
                                {child.description}
                              </span>
                            ) : null}
                          </span>
                          <ArrowUpRight
                            className="mt-0.5 size-4 shrink-0 text-subtle-foreground transition-colors group-hover:text-foreground"
                            aria-hidden="true"
                          />
                        </AppLink>
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
          ) : (
            <NavigationMenuItem key={item.href}>
              <NavigationMenuLink asChild>
                <AppLink
                  href={item.href}
                  aria-current={
                    pathname === item.href || pathname.startsWith(`${item.href}/`)
                      ? "page"
                      : undefined
                  }
                  className={cn(
                    "inline-flex items-center rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                    pathname === item.href || pathname.startsWith(`${item.href}/`)
                      ? "bg-surface-strong text-foreground"
                      : "text-muted-foreground hover:bg-surface hover:text-foreground",
                  )}
                >
                  {item.label}
                </AppLink>
              </NavigationMenuLink>
            </NavigationMenuItem>
          ),
        )}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
