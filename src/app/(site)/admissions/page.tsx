import type { Metadata } from "next";

import { inline } from "@/components/content/text";
import AdmissionsEducation from "@/components/sections/admissions/AdmissionsEducation";
import AdmissionsForms from "@/components/sections/admissions/AdmissionsForms";
import AdmissionsKeyDates from "@/components/sections/admissions/AdmissionsKeyDates";
import AdmissionsSnail from "@/components/sections/admissions/AdmissionsSnail";
import AdmissionsSteps from "@/components/sections/admissions/AdmissionsSteps";
import AdmissionsTeam from "@/components/sections/admissions/AdmissionsTeam";
import PageHero from "@/components/ui/PageHero";
import admissions from "@/content/pages/admissions";
import { pageContent } from "@/lib/server/page-content";

/* The words and search-result text are editable in the portal (src/content/pages/admissions.ts). */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = pageContent(admissions);
  return { title: seo.title, description: seo.description };
}

export default function AdmissionsPage() {
  const { hero } = pageContent(admissions);
  return (
    <>
      {/* post-2461 #f75d70b: cream band, white wave on top, cream wave at the
          bottom so it meets the Key dates band it sits above. */}
      <PageHero
        className="adm-hero adm-hero--tinted"
        title={hero.heading}
        lead={<p>{inline(hero.lead)}</p>}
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

      <AdmissionsKeyDates />
      <AdmissionsSnail />
      <AdmissionsEducation />
      <AdmissionsForms />
      <AdmissionsTeam />
      <AdmissionsSteps />
    </>
  );
}
