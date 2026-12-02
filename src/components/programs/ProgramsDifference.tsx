import type { CSSProperties } from "react";

import { inline } from "@/components/content/text";
import { CheckSquareIcon, HandsHelpingIcon } from "@/components/programs/icons";
import Container from "@/components/ui/Container";
import FlipBox from "@/components/ui/FlipBox";
import programs from "@/content/pages/programs";
import { pageContent } from "@/lib/server/page-content";

/** The scroll scale on the oversized "The", desktop only (range 0-30 here). */
const SENSEI_FX = '{"scale":{"direction":"in-out","speed":2,"range":{"start":0,"end":30}}}';

/** The outer columns drift up as the page scrolls (post-46 #1e695fd / #ab5ba0d). */
const COLUMN_FX =
  '{"translateY":{"direction":"negative","speed":4,"affectedRange":{"start":49,"end":58}}}';

const CARD_BASE = {
  "--w-flipbox-back-bg": "var(--color-accent-5)",
  "--w-flipbox-icon-color": "var(--color-accent-1)",
} as const;

/**
 * post-46 #b4abadf and #38d4645: "The <school> difference" and the three flip
 * boxes that link on to /tuition, /our-teachers and /admissions. Their words
 * are the `difference` cards of src/content/pages/programs.ts, in that order;
 * each card's accessible name is its title, so it follows an edited title.
 */
export default function ProgramsDifference() {
  const { difference } = pageContent(programs);
  const [tuitionCard, teachersCard, admissionsCard] = difference.cards;
  return (
    <section aria-labelledby="programs-difference-title">
      <Container>
        <div className="programs-difference">
          <p className="program-sensei" data-fx={SENSEI_FX} data-fx-devices="desktop">
            {difference.word}
          </p>
          <h2 id="programs-difference-title" className="programs-difference__heading">
            {difference.heading}
          </h2>
          <p className="programs-difference__text">{inline(difference.body)}</p>
        </div>

        <div className="programs-cards">
          <div
            className="programs-cards__a"
            data-reveal="pulse"
            data-fx={COLUMN_FX}
            data-fx-devices="desktop"
          >
            <FlipBox
              effect="slide"
              direction="left"
              heights={{ desktop: 330, tablet: 408, mobile: 408 }}
              label={tuitionCard.title}
              style={{ ...CARD_BASE, "--w-flipbox-front-bg": "var(--color-accent-8)" } as CSSProperties}
              front={{
                icon: <HandsHelpingIcon />,
                title: tuitionCard.title,
                description: inline(tuitionCard.text, { links: false }),
              }}
              back={{ button: { label: tuitionCard.button, href: "/tuition" } }}
            />
          </div>

          <div className="programs-cards__b programs-cards__raised" data-reveal="headShake" data-delay="200">
            <FlipBox
              effect="fade"
              heights={{ desktop: 458, tablet: 490, mobile: 450 }}
              label={teachersCard.title}
              style={
                {
                  ...CARD_BASE,
                  "--w-flipbox-front-bg": "var(--color-accent-5)",
                  "--w-flipbox-radius": "23px",
                } as CSSProperties
              }
              front={{
                image: { src: "/images/home/bird.svg", alt: "", width: 112, height: 86, unoptimized: true },
                title: teachersCard.title,
                description: inline(teachersCard.text, { links: false }),
              }}
              back={{ button: { label: teachersCard.button, href: "/our-teachers" } }}
            />
          </div>

          <div
            className="programs-cards__c"
            data-reveal="pulse"
            data-fx={COLUMN_FX}
            data-fx-devices="desktop"
          >
            <FlipBox
              effect="slide"
              direction="right"
              heights={{ desktop: 330, tablet: 408, mobile: 408 }}
              label={admissionsCard.title}
              style={{ ...CARD_BASE, "--w-flipbox-front-bg": "var(--color-accent-8)" } as CSSProperties}
              front={{
                icon: <CheckSquareIcon />,
                title: admissionsCard.title,
                description: inline(admissionsCard.text, { links: false }),
              }}
              back={{ button: { label: admissionsCard.button, href: "/admissions" } }}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
