import type { ReactNode } from "react";

import Container from "@/components/ui/Container";
import IconBox from "@/components/ui/IconBox";
import {
  CalendarCheckGlyph,
  FileDownloadGlyph,
  FormGlyph,
  HouseGlyph,
  ListAltGlyph,
} from "@/components/sections/admissions/GroupIcons";
import admissions from "@/content/pages/admissions";
import { pageContent } from "@/lib/server/page-content";

interface FormCard {
  title: string;
  icon: ReactNode;
}

/**
 * Both of them are `elementor-view-default` framed icon boxes (post-2461
 * #be74d59 and its five twins): a 1px grey frame with an offset block shadow
 * that deepens to the dark teal on hover.
 *
 * The saved cards are downloads of another school's US admission forms, linking
 * to a `lorem-ipsum.pdf` upload on the original host. This school has published
 * no forms, so the cards name the things the office will talk a family through
 * instead, and their shared caption is an invitation to ask rather than a
 * "Download" that has nothing behind it. They remain plain (non-link) panels.
 *
 * The titles and the caption are editable in the portal
 * (src/content/pages/admissions.ts, section `askUs`); each card's icon stays
 * here, matched to its title by position.
 */
const ICONS: { icon: ReactNode }[] = [
  { icon: <FileDownloadGlyph /> },
  { icon: <HouseGlyph /> },
  { icon: <ListAltGlyph /> },
  { icon: <FormGlyph /> },
  { icon: <CalendarCheckGlyph /> },
  { icon: <FormGlyph /> },
];

function Row({ cards, caption, second }: { cards: FormCard[]; caption: string; second?: boolean }) {
  return (
    <section className={["adm-forms", second ? "adm-forms--second" : null].filter(Boolean).join(" ")}>
      <Container>
        <div className="adm-row adm-row--extended">
          {cards.map((card, index) => (
            <div className="adm-forms__col" key={`${card.title}-${index}`}>
              <IconBox
                className="adm-download"
                icon={card.icon}
                title={card.title}
                titleTag="h3"
                description={caption}
                align="start"
                boxed
              />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default function AdmissionsForms() {
  const { askUs } = pageContent(admissions);
  /* Six cards, always (the field is fixed): the first three are the top row. */
  const cards: FormCard[] = askUs.cards.map((card, index) => ({ title: card.title, icon: ICONS[index]?.icon }));
  return (
    <>
      <Row cards={cards.slice(0, 3)} caption={askUs.caption} />
      <Row cards={cards.slice(3)} caption={askUs.caption} second />
    </>
  );
}
