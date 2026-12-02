import type { Metadata } from "next";
import type { CSSProperties } from "react";

import { inline } from "@/components/content/text";
import TourForm from "@/components/sections/schedule-a-tour/TourForm";
import PageHero from "@/components/ui/PageHero";
import scheduleATour from "@/content/pages/schedule-a-tour";
import { pageContent } from "@/lib/server/page-content";

/* The words and search-result text are editable in the portal (src/content/pages/schedule-a-tour.ts). */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = pageContent(scheduleATour);
  return { title: seo.title, description: seo.description };
}

export default function ScheduleATourPage() {
  const { hero } = pageContent(scheduleATour);
  return (
    <>
      {/* post-1070 #cf7ef88: cream band with a white wave top and bottom. */}
      <PageHero
        className="adm-hero"
        style={{ "--adm-hero-art-md": "48%" } as CSSProperties}
        title={hero.heading}
        lead={<p>{inline(hero.lead)}</p>}
        image={{
          src: "/images/home/illustration-people-1.svg",
          alt: "",
          width: 210,
          height: 268,
          unoptimized: true,
          reveal: "bounceInUp",
        }}
      />

      <TourForm />
    </>
  );
}
