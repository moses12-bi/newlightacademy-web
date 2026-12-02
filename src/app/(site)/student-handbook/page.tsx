import type { Metadata } from "next";

import { inline } from "@/components/content/text";
import HandbookBody from "@/components/sections/student-handbook/HandbookBody";
import HandbookIntro from "@/components/sections/student-handbook/HandbookIntro";
import PageHero from "@/components/ui/PageHero";
import studentHandbook from "@/content/pages/student-handbook";
import { pageContent } from "@/lib/server/page-content";

/* The words, photo and search-result text are editable in the portal (src/content/pages/student-handbook.ts). */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = pageContent(studentHandbook);
  return { title: seo.title, description: seo.description };
}

export default function StudentHandbookPage() {
  const { hero } = pageContent(studentHandbook);
  return (
    <>
      {/* post-1093 #f4e3be9 */}
      <PageHero
        title={hero.heading}
        lead={inline(hero.lead)}
        dividerFill={{ top: "var(--color-accent-5)", bottom: "var(--color-accent-8)" }}
        image={{
          src: "/images/fox-color.svg",
          alt: "",
          width: 157,
          height: 145,
          unoptimized: true,
          reveal: "bounceInUp",
        }}
      />
      <HandbookIntro />
      <HandbookBody />
    </>
  );
}
