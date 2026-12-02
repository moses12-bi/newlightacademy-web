import type { Metadata } from "next";

import AboutHero from "@/components/sections/AboutHero";
import HealthAndSafety from "@/components/sections/HealthAndSafety";
import OurCommunity from "@/components/sections/OurCommunity";
import OurGraduates from "@/components/sections/OurGraduates";
import OurHistory from "@/components/sections/OurHistory";
import about from "@/content/pages/about";
import { pageContent } from "@/lib/server/page-content";

/* The words, photos and search-result text are editable in the portal (src/content/pages/about.ts). */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = pageContent(about);
  return { title: seo.title, description: seo.description };
}

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <OurHistory />
      <OurGraduates />
      <OurCommunity />
      <HealthAndSafety />
    </>
  );
}
