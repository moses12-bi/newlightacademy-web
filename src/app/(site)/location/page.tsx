import type { Metadata } from "next";

import { inline } from "@/components/content/text";
import LocationFaq from "@/components/sections/location/LocationFaq";
import LocationMapSection from "@/components/sections/location/LocationMapSection";
import PageHero from "@/components/ui/PageHero";
import locationPage from "@/content/pages/location";
import { pageContent } from "@/lib/server/page-content";
import { siteDetails } from "@/lib/server/site-details";

/* The words and search-result text are editable in the portal (src/content/pages/location.ts). */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = pageContent(locationPage);
  return { title: seo.title, description: seo.description };
}

export default function LocationPage() {
  const details = siteDetails();
  const { hero, map, visit } = pageContent(locationPage);
  return (
    <>
      <PageHero
        title={hero.heading}
        lead={inline(hero.lead)}
        image={{
          src: "/images/home/illustration-tree-2.svg",
          alt: "",
          width: 141,
          height: 148,
          unoptimized: true,
          reveal: "bounceInUp",
        }}
      />
      <LocationMapSection
        addressLines={details.addressLines}
        addressDetail={details.addressDetail}
        map={map}
        visit={visit}
      />
      <LocationFaq />
    </>
  );
}
