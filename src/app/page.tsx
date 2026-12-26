import { CommunityShowcase } from "@/components/landing/community-showcase";
import { GeneratorShowcase } from "@/components/landing/generator-showcase";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "SVG Studio — Create stunning SVG graphics in seconds",
  description:
    "Create stunning SVG graphics in seconds. Generate beautiful blobs, waves, gradients and patterns — customize, download and share. Free, no sign-up.",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <Hero />
      <GeneratorShowcase />
      <HowItWorks />
      <CommunityShowcase />
    </>
  );
}
