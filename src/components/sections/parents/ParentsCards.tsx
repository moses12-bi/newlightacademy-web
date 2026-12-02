import Image from "next/image";
import type { CSSProperties } from "react";

import { inline } from "@/components/content/text";
import Container from "@/components/ui/Container";
import FlipBox from "@/components/ui/FlipBox";
import type { FlipBoxHeights, FlipBoxProps } from "@/components/ui/FlipBox";
import parents from "@/content/pages/parents";
import type { PageValues } from "@/lib/content/schema";
import { pageContent } from "@/lib/server/page-content";

/** A card's words, editable in the portal (src/content/pages/parents.ts, section `cards`). */
type CardWords = PageValues<typeof parents>["cards"]["cards"][number];

/** A card's place and look. Its words come from the portal, in the same order. */
interface FlipCard {
  /** Front-face padding variant, from each widget's overlay padding. */
  pad: string;
  /** The whole back face is a link in the save; this is where its button goes.
      Without one, the back shows the card's button text as plain words. */
  href?: string;
  effect: NonNullable<FlipBoxProps["effect"]>;
  direction?: FlipBoxProps["direction"];
  /** `true` = cream front (accent-8); `false` = white (accent-5). */
  cream: boolean;
  heights: FlipBoxHeights;
}

const SHORT: FlipBoxHeights = { desktop: 320, tablet: 300, mobile: 285 };
const TALL: FlipBoxHeights = { desktop: 380, tablet: 300, mobile: 285 };

/* post-3216: every back face is white; the fronts alternate white and cream. */
function faceStyle(cream: boolean): CSSProperties {
  return {
    "--w-flipbox-front-bg": cream ? "var(--color-accent-8)" : "var(--color-accent-5)",
    "--w-flipbox-back-bg": "var(--color-accent-5)",
  } as CSSProperties;
}

/* In page order, as the portal lists them: three cards in the first row, the
   two either side of the fox, then three in the last row. */
const CARDS: FlipCard[] = [
  /* School Payments */
  { pad: "parents-flip", href: "/make-a-payment", effect: "fade", cream: false, heights: SHORT },
  /* School Readiness */
  {
    pad: "parents-flip parents-flip--soft",
    href: "/about",
    effect: "slide",
    direction: "up",
    cream: true,
    heights: SHORT,
  },
  /* School Information. There is no prospectus file to link yet, so the back
     face carries a short instruction rather than a download that would not
     resolve. */
  { pad: "parents-flip", effect: "fade", cream: false, heights: SHORT },
  /* Finding Us */
  {
    pad: "parents-flip parents-flip--plain parents-flip--map",
    href: "/location",
    effect: "slide",
    direction: "left",
    cream: true,
    heights: TALL,
  },
  /* A Warm Welcome */
  {
    pad: "parents-flip parents-flip--flat parents-flip--raise",
    href: "/schedule-a-tour",
    effect: "slide",
    direction: "right",
    cream: true,
    heights: TALL,
  },
  /* The School Day */
  {
    pad: "parents-flip parents-flip--flat",
    href: "/daily-schedule",
    effect: "fade",
    cream: false,
    heights: SHORT,
  },
  /* Our Classes */
  {
    pad: "parents-flip parents-flip--low",
    href: "/location",
    effect: "slide",
    direction: "down",
    cream: true,
    heights: { desktop: 320, tablet: 300 },
  },
  /* Reporting an Absence */
  { pad: "parents-flip parents-flip--flat", href: "/location", effect: "fade", cream: false, heights: SHORT },
];

function Card({ card, words }: { card: FlipCard; words: CardWords }) {
  return (
    <FlipBox
      className={card.pad}
      style={faceStyle(card.cream)}
      effect={card.effect}
      direction={card.direction}
      heights={card.heights}
      label={words.title}
      front={{ title: words.title, titleTag: "h2", description: inline(words.text, { links: false }) }}
      back={
        card.href
          ? { button: { label: words.button, href: card.href } }
          : { description: words.button }
      }
    />
  );
}

/**
 * post-3216 #3dafeb6 / #a674e76 / #891e7c8 — three rows of flip cards with the
 * fox illustration sitting in the middle column of the second row.
 */
export default function ParentsCards() {
  const { cards } = pageContent(parents);
  const card = (index: number) => <Card card={CARDS[index]} words={cards.cards[index]} />;
  return (
    <section className="parents-cards" aria-label="Parent information">
      <Container>
        <div className="parents-row">
          {[0, 1, 2].map((index) => (
            <div key={index}>{card(index)}</div>
          ))}
        </div>

        <div className="parents-row">
          <div>{card(3)}</div>
          <div className="parents-fox">
            <Image src="/images/fox-color.svg" alt="" width={157} height={145} unoptimized />
          </div>
          <div>{card(4)}</div>
        </div>

        <div className="parents-row">
          {[5, 6, 7].map((index) => (
            <div key={index}>{card(index)}</div>
          ))}
        </div>
      </Container>
    </section>
  );
}
