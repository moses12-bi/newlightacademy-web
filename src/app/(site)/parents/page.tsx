import type { Metadata } from "next";

import ParentsCards from "@/components/sections/parents/ParentsCards";
import ParentsHero from "@/components/sections/parents/ParentsHero";
import ParentsVisit from "@/components/sections/parents/ParentsVisit";
import parents from "@/content/pages/parents";
import { pageContent } from "@/lib/server/page-content";

/* The words and search-result text are editable in the portal (src/content/pages/parents.ts). */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = pageContent(parents);
  return { title: seo.title, description: seo.description };
}

export default function ParentsPage() {
  return (
    <>
      <ParentsHero />
      <ParentsCards />
      <ParentsVisit />
    </>
  );
}
