/**
 * Every page whose words and photos staff can edit in the portal
 * (/admin/pages), in the order the editor lists them: the header, menu and
 * footer (on every page) first, then the website's menu order, then the pages
 * that are not in the menu. Each file holds one page's definition
 * (src/lib/content/schema.ts): its sections, fields and the original wording.
 */
import type { PageDef } from "@/lib/content/schema";

import about from "./about";
import admissions from "./admissions";
import blog from "./blog";
import careers from "./careers";
import comingSoon from "./coming-soon";
import dailySchedule from "./daily-schedule";
import faq from "./faq";
import gallery from "./gallery";
import home from "./home";
import howToApply from "./how-to-apply";
import location from "./location";
import makeAPayment from "./make-a-payment";
import notFound from "./not-found";
import ourTeachers from "./our-teachers";
import parents from "./parents";
import programs from "./programs";
import reviews from "./reviews";
import scheduleATour from "./schedule-a-tour";
import schoolCalendar from "./school-calendar";
import site from "./site";
import studentHandbook from "./student-handbook";
import tuition from "./tuition";

export const PAGES: readonly PageDef[] = [
  site,
  home,
  about,
  gallery,
  ourTeachers,
  careers,
  dailySchedule,
  programs,
  admissions,
  tuition,
  howToApply,
  faq,
  scheduleATour,
  comingSoon,
  parents,
  makeAPayment,
  studentHandbook,
  schoolCalendar,
  blog,
  location,
  reviews,
  notFound,
];

export function pageById(id: string): PageDef | undefined {
  return PAGES.find((page) => page.id === id);
}
