import type { Metadata } from "next";

import AgeCards from "@/components/programs/AgeCards";
import ProgramsDifference from "@/components/programs/ProgramsDifference";
import ProgramsHero from "@/components/programs/ProgramsHero";
import ProgramsPromise from "@/components/programs/ProgramsPromise";
import ProgramsSafety from "@/components/programs/ProgramsSafety";
import ProgramsTuition from "@/components/programs/ProgramsTuition";
import ProgramsVideoBand from "@/components/programs/ProgramsVideoBand";
import programs from "@/content/pages/programs";
import { pageContent } from "@/lib/server/page-content";

/* The words, photos and search-result text are editable in the portal (src/content/pages/programs.ts). */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = pageContent(programs);
  return { title: seo.title, description: seo.description };
}

export default function ProgramsPage() {
  return (
    <>
      <ProgramsHero />
      <ProgramsPromise />
      <ProgramsVideoBand />
      <ProgramsDifference />
      <AgeCards />
      <ProgramsTuition />
      <ProgramsSafety />
    </>
  );
}
