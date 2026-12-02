import type { Metadata } from "next";
import type { CSSProperties } from "react";

import { inline } from "@/components/content/text";
import ApplyChoices from "@/components/sections/how-to-apply/ApplyChoices";
import ApplyForm from "@/components/sections/how-to-apply/ApplyForm";
import ApplySteps from "@/components/sections/how-to-apply/ApplySteps";
import PageHero from "@/components/ui/PageHero";
import howToApply from "@/content/pages/how-to-apply";
import { admissionsSettings, CLASSES } from "@/lib/server/admissions";
import { ACCEPTED_EXTENSIONS } from "@/lib/server/files";
import { pageContent } from "@/lib/server/page-content";

/* The words and search-result text are editable in the portal (src/content/pages/how-to-apply.ts). */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = pageContent(howToApply);
  return { title: seo.title, description: seo.description };
}

export default function HowToApplyPage() {
  const { hero } = pageContent(howToApply);
  return (
    <>
      {/* post-1064 #ee8cd9b: cream band with a white wave top and bottom, and a
          50px gap under it on phones. */}
      <PageHero
        className="adm-hero"
        style={
          {
            "--adm-hero-art": "28%",
            "--adm-hero-art-md": "38%",
            "--adm-hero-mb-sm": "50px",
          } as CSSProperties
        }
        title={hero.heading}
        lead={<p>{inline(hero.lead)}</p>}
        image={{
          src: "/images/home/illustration-people-3.svg",
          alt: "",
          width: 280,
          height: 494,
          unoptimized: true,
          reveal: "zoomInDown",
        }}
      />

      <ApplyChoices />
      <ApplySteps />
      <ApplyForm admissions={admissionsSettings()} classes={CLASSES} accept={ACCEPTED_EXTENSIONS} />
    </>
  );
}
