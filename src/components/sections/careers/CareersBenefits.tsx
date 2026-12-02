import type { CSSProperties } from "react";

import { imageProps } from "@/components/content/image";
import { inline } from "@/components/content/text";
import { AGE_CARDS } from "@/components/programs/AgeCards";
import Container from "@/components/ui/Container";
import ImageBox from "@/components/ui/ImageBox";
import careers from "@/content/pages/careers";
import programs from "@/content/pages/programs";
import { pageContent } from "@/lib/server/page-content";

interface Benefit {
  /** The class's card on /programs: this card links to it and shares its photograph. */
  classId: string;
  /** Panel, hover panel, title colour, eye colour and eye angle, from post-1044. */
  bg: string;
  bgHover: string;
  titleColor: string;
  eyeColor: string;
  eyeAngle: string;
}

/** Where a class's card sits among the /programs class cards (and so among their editable photos). */
function ageCardIndex(id: string): number {
  const index = AGE_CARDS.findIndex((candidate) => candidate.id === id);
  if (index < 0) throw new Error(`No class card on /programs with the id "${id}"`);
  return index;
}

/**
 * The four classes a teacher could join, in the order of the saved cards. Each
 * shows the school's photograph of that class and links to it on /programs.
 * Their titles and lines are the `classes` cards of src/content/pages/careers.ts,
 * in this order; the photo is that class's photo on /programs (the `ages` cards
 * of src/content/pages/programs.ts), so a photo changed there changes here too.
 */
const BENEFITS: Benefit[] = [
  {
    classId: "baby-class",
    bg: "var(--color-tint-peach)",
    bgHover: "var(--color-tint-peach-hover)",
    titleColor: "var(--color-brand-coral)",
    eyeColor: "var(--color-accent-1)",
    eyeAngle: "60deg",
  },
  {
    classId: "middle-class",
    bg: "var(--color-tint-ice)",
    bgHover: "var(--color-tint-ice-hover)",
    titleColor: "var(--color-accent-2)",
    eyeColor: "var(--color-accent-2)",
    eyeAngle: "129deg",
  },
  {
    classId: "top-class",
    bg: "var(--color-tint-cream)",
    bgHover: "var(--color-tint-cream-hover)",
    titleColor: "var(--color-brand-orange)",
    eyeColor: "var(--color-brand-orange)",
    eyeAngle: "8deg",
  },
  {
    classId: "primary-school",
    bg: "var(--color-tint-mint)",
    bgHover: "var(--color-tint-mint-hover)",
    titleColor: "var(--color-brand-green)",
    eyeColor: "var(--color-brand-green)",
    eyeAngle: "269deg",
  },
];

/** #bf6576c — the four cards. */
export default function CareersBenefits() {
  const { classes } = pageContent(careers);
  const { ages } = pageContent(programs);
  return (
    <section className="careers-benefits">
      <Container>
        <div className="careers-benefits__grid">
          {BENEFITS.map((benefit, index) => {
            const copy = classes.cards[index];
            const classIndex = ageCardIndex(benefit.classId);
            const card = AGE_CARDS[classIndex];
            const { photo } = ages.cards[classIndex];
            return (
              <ImageBox
                key={benefit.classId}
                href={`/programs#${card.id}`}
                title={inline(copy.title, { links: false })}
                description={inline(copy.text, { links: false })}
                eye
                image={{
                  ...imageProps(photo),
                  sizes: "(max-width: 767px) 85vw, (max-width: 1024px) 42vw, 270px",
                }}
                style={
                  {
                    "--w-imagebox-bg": benefit.bg,
                    "--w-imagebox-bg-hover": benefit.bgHover,
                    "--w-imagebox-title-color": benefit.titleColor,
                    "--w-imagebox-eye-color": benefit.eyeColor,
                    "--w-imagebox-eye-angle": benefit.eyeAngle,
                  } as CSSProperties
                }
              />
            );
          })}
        </div>
      </Container>
    </section>
  );
}
