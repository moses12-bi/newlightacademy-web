import type { Metadata } from "next";

import { inline } from "@/components/content/text";
import TuitionDiscounts from "@/components/sections/tuition/TuitionDiscounts";
import TuitionPlans, { FIRST_BAND, SECOND_BAND } from "@/components/sections/tuition/TuitionPlans";
import TuitionSupport from "@/components/sections/tuition/TuitionSupport";
import PageHero from "@/components/ui/PageHero";
import tuition from "@/content/pages/tuition";
import { pageContent } from "@/lib/server/page-content";

/* The words and search-result text are editable in the portal (src/content/pages/tuition.ts). */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = pageContent(tuition);
  return { title: seo.title, description: seo.description };
}

export default function TuitionPage() {
  const { hero, nursery, primary } = pageContent(tuition);
  return (
    <>
      {/* post-1066 #1e1c759: white wave on top, cream wave at the bottom so it
          meets the cream band of price tables below. */}
      <PageHero
        className="adm-hero adm-hero--tinted"
        title={hero.heading}
        lead={<p>{inline(hero.lead)}</p>}
        dividerFill={{ top: "var(--color-accent-5)", bottom: "var(--color-accent-8)" }}
        image={{
          src: "/images/home/illustration-tree-2.svg",
          alt: "",
          width: 141,
          height: 148,
          unoptimized: true,
          reveal: "bounceInUp",
        }}
      />

      <TuitionPlans plans={FIRST_BAND} cards={nursery.cards} />
      <TuitionPlans plans={SECOND_BAND} cards={primary.cards} second />
      <TuitionDiscounts />
      <TuitionSupport />
    </>
  );
}
