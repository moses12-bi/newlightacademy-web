import type { Metadata } from "next";

import CalendarContact from "@/components/sections/school-calendar/CalendarContact";
import CalendarMonths, {
  formatCalendarDate,
  selectAcademicYear,
  type SelectedAcademicYear,
} from "@/components/sections/school-calendar/CalendarMonths";
import CalendarScene from "@/components/sections/school-calendar/CalendarScene";
import CalendarVisit from "@/components/sections/school-calendar/CalendarVisit";
import PageHero from "@/components/ui/PageHero";
import schoolCalendar from "@/content/pages/school-calendar";
import type { PageValues } from "@/lib/content/schema";
import { pageContent } from "@/lib/server/page-content";

/**
 * Regenerate once a day. The page picks which academic year to show from the
 * date, so without this the choice would be frozen at whatever day the site was
 * built and the calendar would quietly go stale a year later.
 */
export const revalidate = 86400;

/** The sentence's words, editable in the portal (src/content/pages/school-calendar.ts, section `hero`). */
type IntroWords = PageValues<typeof schoolCalendar>["hero"];

/**
 * The parts of a sentence, one space between them, none before punctuation:
 * "…for 2026/2027; the calendar…", "…7 September 2026."
 */
function sentence(...parts: string[]): string {
  let out = parts[0] ?? "";
  for (const part of parts.slice(1)) out += /^[.,;:!?)]/.test(part) ? part : ` ${part}`;
  return out;
}

/**
 * One sentence describing where we are in the published calendar. `awaiting` is
 * the honest case that matters: the last published year has finished and its
 * successor has not been added, so the page must not present old dates as if
 * they were the current term. The words come from the portal; the school year
 * and its first day come from the calendar and are put between them.
 */
function describe(selected: SelectedAcademicYear | null, words: IntroWords): string {
  if (!selected) {
    return words.noCalendar;
  }

  const { year, state } = selected;

  if (state === "upcoming") {
    return sentence(
      words.upcomingStart,
      year.label,
      words.upcomingMiddle,
      formatCalendarDate(year.opensOn),
      words.upcomingEnd,
    );
  }

  if (state === "awaiting") {
    return sentence(words.awaitingStart, year.label, words.awaitingEnd);
  }

  return sentence(words.currentStart, year.label, words.currentEnd);
}

/* The page title is editable in the portal (src/content/pages/school-calendar.ts,
   section `seo`); the description is the sentence under the heading, so it
   follows the calendar too. */
export async function generateMetadata(): Promise<Metadata> {
  const { hero, seo } = pageContent(schoolCalendar);
  const selected = selectAcademicYear(new Date());
  return {
    title: seo.title,
    description: describe(selected, hero),
  };
}

export default function SchoolCalendarPage() {
  const { hero, terms } = pageContent(schoolCalendar);
  const selected = selectAcademicYear(new Date());
  const panels = selected ? selected.year.panels : [];

  return (
    <>
      {/* post-1095 #0e83956 */}
      <PageHero
        className="calendar-hero"
        title={hero.heading}
        lead={describe(selected, hero)}
        dividerFill={{ top: "var(--color-accent-5)", bottom: "var(--color-accent-8)" }}
        image={{
          src: "/images/school-calendar/illustration-people-5.png",
          alt: "",
          width: 982,
          height: 800,
          reveal: "bounceInUp",
        }}
      />

      {panels.map((months, index) => (
        <CalendarMonths
          key={months[0].heading}
          months={months}
          words={terms}
          first={index === 0}
          last={index === panels.length - 1}
        />
      ))}

      <CalendarVisit />
      <CalendarScene />
      <CalendarContact />
    </>
  );
}
