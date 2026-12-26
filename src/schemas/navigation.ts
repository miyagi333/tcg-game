import { z } from "zod";

/**
 * Navigation contract shared by the header, the mobile drawer and the footer.
 */

export const navLinkSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
  description: z.string().min(1).optional(),
  badge: z.string().min(1).optional(),
  external: z.boolean().optional(),
});

export const navItemSchema = navLinkSchema.extend({
  /** Child links turn a top-level item into a menu (desktop) or a group (mobile). */
  items: z.array(navLinkSchema).min(1).optional(),
});

export const navGroupSchema = z.object({
  title: z.string().min(1),
  items: z.array(navItemSchema).min(1),
});

export const footerColumnSchema = z.object({
  title: z.string().min(1),
  items: z.array(navItemSchema).min(1),
});

export const navigationSchema = z.object({
  primary: z.array(navItemSchema).min(1),
  footer: z.array(footerColumnSchema).min(1),
  legal: z.array(navLinkSchema).min(1),
  social: z.array(navLinkSchema).min(1),
});

export type NavLink = z.infer<typeof navLinkSchema>;
export type NavItem = z.infer<typeof navItemSchema>;
export type NavGroup = z.infer<typeof navGroupSchema>;
export type FooterColumn = z.infer<typeof footerColumnSchema>;
export type Navigation = z.infer<typeof navigationSchema>;
