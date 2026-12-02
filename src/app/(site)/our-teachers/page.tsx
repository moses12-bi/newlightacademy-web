import type { Metadata } from "next";

import { inline } from "@/components/content/text";
import TeachersClosing from "@/components/sections/our-teachers/TeachersClosing";
import TeachersProfile from "@/components/sections/our-teachers/TeachersProfile";
import TeachersTeam from "@/components/sections/our-teachers/TeachersTeam";
import PageHero from "@/components/ui/PageHero";
import ourTeachers from "@/content/pages/our-teachers";
import { pageContent } from "@/lib/server/page-content";
import { publicTeam } from "@/lib/server/staff";

/* The words, photos and search-result text are editable in the portal (src/content/pages/our-teachers.ts). */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = pageContent(ourTeachers);
  return { title: seo.title, description: seo.description };
}

export default function TeachersPage() {
  const { hero } = pageContent(ourTeachers);
  return (
    <>
      {/* #a991a89 — cream hero, white waves top and bottom, bird illustration. */}
      <PageHero
        title={hero.heading}
        lead={inline(hero.lead)}
        image={{
          src: "/images/home/bird.svg",
          alt: "",
          width: 112,
          height: 86,
          unoptimized: true,
          reveal: "bounceInUp",
        }}
      />
      <TeachersProfile />
      <TeachersTeam members={publicTeam()} />
      <TeachersClosing />
    </>
  );
}
