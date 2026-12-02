import type siteContent from "@/content/pages/site";
import type { PageValues } from "@/lib/content/schema";

export interface NavLink {
  label: string;
  href: string;
}

export interface NavItem extends NavLink {
  children?: NavLink[];
  /** Rainbow hover colour applied to this top-level item by the header. */
  accent?: string;
}

/*
 * The header and footer menus: where each link goes, in order. The words on the
 * links are editable in the portal (src/content/pages/site.ts), one entry per
 * link in the same order as the lists here, and the functions below pair the two
 * up. Labels may change; hrefs may not, and neither may the number of links:
 * add or remove one here and in the definition together.
 */

type Words = PageValues<typeof siteContent>;

/** Each address with the words staff gave it, by position. */
function withLabels(hrefs: readonly string[], words: readonly { label: string }[]): NavLink[] {
  return hrefs.map((href, index) => ({ label: words[index].label, href }));
}

interface MenuEntry {
  href: string;
  accent: string;
  /** A dropdown: its addresses, and the field of the header's words that holds their labels. */
  children?: { words: "about" | "admissions" | "parents"; hrefs: readonly string[] };
}

/**
 * Primary header navigation. The `accent` values are the theme's "rainbow"
 * hover colours, applied to the top-level items in order (1-based in the kit).
 *
 * A group's own page is NOT repeated as its first child. The top-level label is
 * itself a link — on desktop, and on mobile too, where the chevron that opens
 * the submenu is a separate control beside it — so an "About Us" under "About"
 * was a second route to the page the parent already went to.
 */
const MAIN_NAV: readonly MenuEntry[] = [
  /* A plain link, not a dropdown: the theme's second home layout was removed,
     so there is nothing for the Home menu to drop down to. */
  { href: "/", accent: "var(--color-accent-1)" },
  {
    href: "/about",
    accent: "var(--color-accent-2)",
    children: { words: "about", hrefs: ["/gallery", "/our-teachers", "/careers", "/daily-schedule"] },
  },
  /* A plain link too: every class is described on the one Programs page, and
     the old per-class addresses redirect there (next.config.ts). */
  { href: "/programs", accent: "var(--color-nav-3)" },
  {
    href: "/admissions",
    accent: "var(--color-nav-4)",
    children: { words: "admissions", hrefs: ["/tuition", "/how-to-apply", "/faq", "/schedule-a-tour", "/coming-soon"] },
  },
  {
    href: "/parents",
    accent: "var(--color-nav-5)",
    children: { words: "parents", hrefs: ["/make-a-payment", "/student-handbook", "/school-calendar", "/blog"] },
  },
  { href: "/location", accent: "var(--color-nav-7)" },
];

/** The header's menu, labelled with the header section's words. */
export function mainNav(words: Words["header"]): NavItem[] {
  return MAIN_NAV.map(({ href, accent, children }, index) => ({
    label: words.menu[index].label,
    href,
    accent,
    ...(children ? { children: withLabels(children.hrefs, words[children.words]) } : {}),
  }));
}

/** Footer band B, first navigation column; the legal row repeats it. */
const FOOTER_NAV_PRIMARY = ["/admissions", "/programs", "/school-calendar"];

/** Footer band B, second navigation column. */
const FOOTER_NAV_SECONDARY = ["/blog", "/about", "/location"];

export function footerNavPrimary(words: Words["footer"]): NavLink[] {
  return withLabels(FOOTER_NAV_PRIMARY, words.firstColumn);
}

export function footerNavSecondary(words: Words["footer"]): NavLink[] {
  return withLabels(FOOTER_NAV_SECONDARY, words.secondColumn);
}
