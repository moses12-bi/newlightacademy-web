import type { Metadata } from "next";
import type { CSSProperties } from "react";

import { inline } from "@/components/content/text";
import FaqGroups from "@/components/sections/faq/FaqGroups";
import PageHero from "@/components/ui/PageHero";
import faq from "@/content/pages/faq";
import { pageContent } from "@/lib/server/page-content";

/* The words and search-result text are editable in the portal (src/content/pages/faq.ts). */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = pageContent(faq);
  return { title: seo.title, description: seo.description };
}

export default function FaqPage() {
  const { hero } = pageContent(faq);
  return (
    <>
      {/* post-1068 #99e3143: cream band with a white wave top and bottom, plus a
          100px gap under it on tablet and 50px on phones. */}
      <PageHero
        className="adm-hero"
        style={{ "--adm-hero-mb-md": "100px", "--adm-hero-mb-sm": "50px" } as CSSProperties}
        title={hero.heading}
        lead={<p>{inline(hero.lead)}</p>}
        image={{
          src: "/images/fox-color.svg",
          alt: "",
          width: 157,
          height: 145,
          unoptimized: true,
          reveal: "zoomInDown",
        }}
      />

      <FaqGroups />
    </>
  );
}
