import { ImageResponse } from "next/og";

import { siteConfig } from "@/config/site";

export const alt = `${siteConfig.name} — ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

/**
 * Default Open Graph / Twitter card image, generated at build time.
 * Individual pages can add their own `opengraph-image.tsx` to override it.
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        backgroundColor: "#ffffff",
        backgroundImage:
          "radial-gradient(900px 500px at 15% -10%, rgba(124,58,237,0.18), transparent 70%), radial-gradient(700px 460px at 90% 0%, rgba(47,107,255,0.16), transparent 70%), radial-gradient(600px 420px at 60% 110%, rgba(255,107,87,0.16), transparent 70%)",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 18,
            backgroundImage: "linear-gradient(135deg, #7C3AED 0%, #2F6BFF 55%, #FF6B57 100%)",
          }}
        />
        <div style={{ fontSize: 34, fontWeight: 600, color: "#0B0B12" }}>{siteConfig.name}</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div
          style={{
            fontSize: 82,
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
            color: "#0B0B12",
            maxWidth: 900,
          }}
        >
          Create stunning SVG graphics in seconds.
        </div>
        <div style={{ fontSize: 30, color: "#5C5C70", maxWidth: 860 }}>
          Free online SVG generator for designers, developers and creators.
        </div>
      </div>

      <div
        style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 26, color: "#6E6E84" }}
      >
        <div
          style={{
            display: "flex",
            padding: "10px 22px",
            borderRadius: 999,
            backgroundColor: "#F1EBFF",
            color: "#7C3AED",
            fontWeight: 600,
          }}
        >
          Free · No sign-up
        </div>
        <div>SVG · PNG · CSS · React</div>
      </div>
    </div>,
    size,
  );
}
