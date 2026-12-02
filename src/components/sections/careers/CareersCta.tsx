import type { CSSProperties, ReactNode } from "react";

import { CloudSunIcon, SlideshareIcon } from "@/components/sections/careers/CareersIcons";
import Container from "@/components/ui/Container";
import IconBox from "@/components/ui/IconBox";
import careers from "@/content/pages/careers";
import { pageContent } from "@/lib/server/page-content";

interface Card {
  href: string;
  icon: ReactNode;
}

/** The two cards, in order; their words are the `links` cards of src/content/pages/careers.ts. */
const CARDS: Card[] = [
  { href: "/faq", icon: <SlideshareIcon /> },
  { href: "/schedule-a-tour", icon: <CloudSunIcon /> },
];

/** Ported from post-1044 #f3c2bfc / #d4cf1de. */
const CARD_STYLE: CSSProperties = {
  "--w-iconbox-icon-size": "55px",
  "--w-iconbox-icon-color": "var(--color-accent-3)",
  "--w-iconbox-description-color": "var(--color-accent-2)",
} as CSSProperties;

/** #e8a94a2 — two framed link cards in a 1000px well. */
export default function CareersCta() {
  const { links } = pageContent(careers);
  return (
    <section>
      <Container>
        <div className="careers-cta">
          {CARDS.map((card, index) => (
            <IconBox
              key={card.href}
              boxed
              align="start"
              href={card.href}
              icon={card.icon}
              title={links.cards[index].title}
              description={links.cards[index].link}
              style={CARD_STYLE}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
