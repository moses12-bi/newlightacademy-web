import type { Metadata } from "next";

import ComingSoonPanel from "@/components/sections/coming-soon/ComingSoonPanel";
import comingSoon from "@/content/pages/coming-soon";
import { pageContent } from "@/lib/server/page-content";

/* The words and search-result text are editable in the portal (src/content/pages/coming-soon.ts). */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = pageContent(comingSoon);
  return { title: seo.title, description: seo.description };
}

export default function ComingSoonPage() {
  return <ComingSoonPanel />;
}
