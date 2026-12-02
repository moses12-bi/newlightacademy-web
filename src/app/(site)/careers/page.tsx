import type { Metadata } from "next";

import { inline } from "@/components/content/text";
import CareersBenefits from "@/components/sections/careers/CareersBenefits";
import CareersCta from "@/components/sections/careers/CareersCta";
import CareersPerks from "@/components/sections/careers/CareersPerks";
import CareersVacancies from "@/components/sections/careers/CareersVacancies";
import PageHero from "@/components/ui/PageHero";
import careers from "@/content/pages/careers";
import { openJobs } from "@/lib/server/jobs";
import { pageContent } from "@/lib/server/page-content";

/* The words and search-result text are editable in the portal (src/content/pages/careers.ts);
   the vacancies are published in the portal's Careers section. */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = pageContent(careers);
  return { title: seo.title, description: seo.description };
}

export default function CareersPage() {
  const { hero } = pageContent(careers);
  return (
    <>
      {/* #28fa3cb — the bottom wave is filled with the blue of the next band. */}
      <PageHero
        className="careers-hero"
        title={hero.heading}
        lead={inline(hero.lead)}
        dividerFill={{ top: "var(--color-accent-5)", bottom: "var(--color-tint-powder)" }}
        image={{
          src: "/images/fox-color.svg",
          alt: "",
          width: 157,
          height: 145,
          unoptimized: true,
          reveal: "bounceInUp",
        }}
      />
      <CareersPerks />
      <CareersVacancies jobs={openJobs()} />
      <CareersBenefits />
      <CareersCta />
    </>
  );
}
