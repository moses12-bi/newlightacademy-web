import type { ReactNode } from "react";

import Container from "@/components/ui/Container";
import IconBox from "@/components/ui/IconBox";
import {
  CoinsGlyph,
  MoneyCheckGlyph,
  PiggyBankGlyph,
} from "@/components/sections/admissions/GroupIcons";
import tuition from "@/content/pages/tuition";
import { pageContent } from "@/lib/server/page-content";

interface SupportCardLink {
  href: string;
  icon: ReactNode;
}

/**
 * The three framed money cards — post-1066 #e744fd0 / #f4f72f4 / #316ccb8,
 * inside a 1000px well. `/for-our-parents/` in the save is this app's
 * `/parents` route.
 *
 * Each card points parents at a person or a page rather than quoting a figure:
 * the school has not published a fee schedule here, and the office is the only
 * place the current one can come from.
 *
 * The cards' titles and texts are editable in the portal
 * (src/content/pages/tuition.ts, section `support`); what stays here is where
 * each card leads and its icon, in the same order.
 */
const CARDS: SupportCardLink[] = [
  { href: "/make-a-payment", icon: <CoinsGlyph /> },
  { href: "/how-to-apply", icon: <MoneyCheckGlyph /> },
  { href: "/parents", icon: <PiggyBankGlyph /> },
];

export default function TuitionSupport() {
  const { support } = pageContent(tuition);
  return (
    <section className="tui-support">
      <Container>
        <div className="tui-support__well adm-row adm-row--extended">
          {CARDS.map((link, index) => (
            <div className="tui-support__col" key={link.href}>
              <IconBox
                className="adm-download"
                icon={link.icon}
                title={support.cards[index].title}
                titleTag="h3"
                description={support.cards[index].text}
                href={link.href}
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
