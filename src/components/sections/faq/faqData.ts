import type faq from "@/content/pages/faq";
import type { PageValues } from "@/lib/content/schema";

/**
 * The six accordion groups on /faq — post-1068 #6ce37b5, #ea24a89, #888c970,
 * #1e8355a, #d45a0c7 and #7204413.
 *
 * Each group's heading, questions and answers are editable in the portal: they
 * are a section of src/content/pages/faq.ts, which also records where the
 * wording came from. What stays here is the order of the groups and each
 * one's anchor.
 */
export interface FaqGroup {
  /**
   * Anchor target, also used by the table of contents. The group's questions
   * are numbered from it for the accordion (`nursery-1`, `nursery-2`, …).
   */
  id: string;
  /** The section of src/content/pages/faq.ts that holds the group's words. */
  section: Exclude<keyof PageValues<typeof faq>, "hero" | "contents" | "seo">;
}

export const FAQ_GROUPS: FaqGroup[] = [
  { id: "about-the-school", section: "school" },
  { id: "nursery", section: "nursery" },
  { id: "primary", section: "primary" },
  { id: "learning-and-care", section: "learning" },
  { id: "admissions", section: "admissions" },
  { id: "practical-questions", section: "practical" },
];
