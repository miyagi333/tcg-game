import { navigationSchema, type Navigation } from "@/schemas/navigation";

/**
 * Navigation is data, not markup: the header, mobile drawer and footer all read
 * from here, so adding a route is a one-line change.
 */
const rawNavigation = {
  primary: [
    { label: "Generators", href: "/generators", description: "All SVG tools" },
    {
      label: "Explore",
      href: "/gallery",
      description: "Templates, gallery and guides",
      items: [
        { label: "Showcase", href: "/showcase", description: "Every generator in six styles" },
        { label: "Templates", href: "/templates", description: "Ready-made starting points" },
        { label: "Gallery", href: "/gallery", description: "Community creations" },
        { label: "Guides", href: "/guides", description: "Step-by-step walkthroughs" },
        { label: "Docs", href: "/docs", description: "Reference and export formats" },
      ],
    },
    { label: "About", href: "/about", description: "Why SVG Studio exists" },
  ],
  footer: [
    {
      title: "Product",
      items: [
        { label: "Generators", href: "/generators" },
        { label: "Showcase", href: "/showcase" },
        { label: "Templates", href: "/templates" },
        { label: "Gallery", href: "/gallery" },
        { label: "Pricing", href: "/pricing" },
        { label: "Changelog", href: "/changelog" },
      ],
    },
    {
      title: "Resources",
      items: [
        { label: "Documentation", href: "/docs" },
        { label: "Blog", href: "/blog" },
        { label: "Guides", href: "/guides" },
        { label: "FAQ", href: "/faq" },
      ],
    },
    {
      title: "Company",
      items: [
        { label: "About", href: "/about" },
        { label: "Contact", href: "/contact" },
        { label: "Brand kit", href: "/brand" },
      ],
    },
  ],
  legal: [
    { label: "Privacy", href: "/legal/privacy" },
    { label: "Terms", href: "/legal/terms" },
    { label: "Licence", href: "/legal/licence" },
  ],
  social: [
    { label: "GitHub", href: "https://github.com/svg-studio/svg-studio", external: true },
    { label: "X", href: "https://x.com/svgstudio", external: true },
    { label: "Discord", href: "https://discord.gg/svgstudio", external: true },
  ],
} satisfies Navigation;

export const navigation: Navigation = navigationSchema.parse(rawNavigation);
