import type { CSSProperties } from "react";

import { imageProps } from "@/components/content/image";
import { inline } from "@/components/content/text";
import Container from "@/components/ui/Container";
import ImageBox from "@/components/ui/ImageBox";
import programs from "@/content/pages/programs";
import { pageContent } from "@/lib/server/page-content";

interface AgeCard {
  /** Anchor target, so other pages can link straight to a class: /programs#baby-class. */
  id: string;
  background: string;
  titleColor: string;
  eyeColor: string;
  eyeAngle: string;
}

/**
 * The four classes, youngest first: their anchors, and the colours and eye
 * rotations of the theme's cards (post-46 #202409e / #a812e9c / #be1e1a1 /
 * #c6f8413). Each class's name, photo, line and ages are editable in the
 * portal: the `ages` cards of src/content/pages/programs.ts, in this same
 * order. The original photographs are the school's own
 * (scripts/process-programs.cjs).
 *
 * The cards are not links. Each class used to have a page of its own; those
 * pages were replaced by this one and only the one-line descriptions were
 * kept (the rest was the theme's placeholder copy; see program-data.ts in git
 * history). The old addresses redirect to these anchors (next.config.ts).
 * Without a link to follow, the cards keep their colour on hover rather than
 * inviting a click that goes nowhere.
 */
export const AGE_CARDS: AgeCard[] = [
  {
    id: "baby-class",
    background: "var(--color-tint-peach)",
    titleColor: "var(--color-brand-coral)",
    eyeColor: "var(--color-accent-1)",
    eyeAngle: "60deg",
  },
  {
    id: "middle-class",
    background: "var(--color-tint-ice)",
    titleColor: "var(--color-accent-2)",
    eyeColor: "var(--color-accent-2)",
    eyeAngle: "129deg",
  },
  {
    id: "top-class",
    background: "var(--color-tint-cream)",
    titleColor: "var(--color-brand-orange)",
    eyeColor: "var(--color-brand-orange)",
    eyeAngle: "8deg",
  },
  {
    id: "primary-school",
    background: "var(--color-tint-mint)",
    titleColor: "var(--color-brand-green)",
    eyeColor: "var(--color-brand-green)",
    eyeAngle: "269deg",
  },
];

/** The scroll scale Elementor puts on the oversized "Ages" word, desktop only. */
const SENSEI_FX = '{"scale":{"direction":"in-out","speed":2,"range":{"start":0,"end":40}}}';

/** "Ages — we meet children where they are.": the four classes on /programs. */
export default function AgeCards() {
  const { ages } = pageContent(programs);
  return (
    <section className="program-ages" aria-labelledby="program-ages-title">
      <Container>
        <div className="program-ages__head">
          <p className="program-sensei" data-fx={SENSEI_FX} data-fx-devices="desktop">
            {ages.word}
          </p>
          <h2 id="program-ages-title" className="program-ages__title">
            {ages.heading}
          </h2>
        </div>

        <div className="program-ages__grid">
          {AGE_CARDS.map((card, index) => {
            const copy = ages.cards[index];
            return (
              <div key={card.id} id={card.id} className="program-ages__card">
                <ImageBox
                  title={copy.title}
                  description={inline(copy.text)}
                  meta={copy.ages}
                  /* The save uses an h6 here; h4 keeps the document's heading
                     levels in order under the card's h3. The kit's h6 scale is
                     restored in programs.css. */
                  metaTag="h4"
                  eye
                  image={{
                    ...imageProps(copy.photo),
                    sizes: "(min-width: 1025px) 25vw, (min-width: 768px) 50vw, 80vw",
                  }}
                  style={
                    {
                      "--w-imagebox-bg": card.background,
                      "--w-imagebox-title-color": card.titleColor,
                      "--w-imagebox-eye-color": card.eyeColor,
                      "--w-imagebox-eye-angle": card.eyeAngle,
                    } as CSSProperties
                  }
                />
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
