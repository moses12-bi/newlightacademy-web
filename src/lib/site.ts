/**
 * Single source of truth for New Light Academy's identity and contact details.
 *
 * Nothing school-editable belongs in a component: every name, tagline, phone
 * number and social account the UI prints comes from this module, so the school
 * can be re-pointed by editing one file.
 *
 * Fields the school has not yet confirmed are left as empty strings or empty
 * arrays on purpose. `hasPhone()`, `hasEmail()`, `hasAddress()` and
 * `socialByIcon()` exist so the UI can drop those rows cleanly rather than
 * render an empty label, a bare `tel:` link or an invented value.
 */

export type SocialIcon = "facebook" | "youtube" | "instagram" | "tiktok";

export interface SocialLink {
  label: string;
  href: string;
  icon: SocialIcon;
}

export interface SiteInfo {
  /** Display name, used everywhere the school is named in running copy. */
  name: string;
  /** Registered name, for metadata and structured data. */
  legalName: string;
  /** Short form, for tight slots and image alt text. */
  shortName: string;
  /** The line that sits under the school name in the hero. */
  tagline: string;
  /** The motto carried on the school crest. */
  motto: string;
  /** Empty until the school confirms which number to publish. */
  phone: string;
  /** Empty when `phone` is empty — never render a bare `tel:`. */
  phoneHref: string;
  /** Empty until the school confirms the address to publish. */
  email: string;
  /** Empty array hides the address block entirely. */
  addressLines: string[];
  /** Cell and village, plus the landmark parents actually navigate by. */
  addressDetail: string;
  /** Google Plus Code, short form — usable as-is in Google Maps search. */
  plusCode: string;
  /** Decoded from `plusCode`; empty strings until a pin is confirmed on site. */
  coordinates: { lat: number; lng: number } | null;
  mapHref: string;
  /** Only accounts that have been confirmed to belong to the school. */
  socials: SocialLink[];
}

/**
 * The header and the mobile menu print the number as `+250 788 317 824`; the
 * footer and two page bands bracket the country code. Derive the second form so
 * both stay tied to one value.
 */
export function displayPhone(phone: string = site.phone): string {
  return phone.replace(/^\+(\d+)\s+/, "(+$1) ");
}

export const site: SiteInfo = {
  name: "New Light Academy",
  legalName: "New Light Academy",
  shortName: "NLA",
  tagline: "The Home of Happiness for Your Children",
  motto: "The Lord Is My Shepherd",

  /* Contact details as the school publishes them. The number is the one the
     school gave for the site in December 2026 (it replaced +250 788 307 542);
     the address is the one carried on the school's Instagram profile and in its
     entry in the national register of accredited schools. Blank any line the
     school asks us not to publish — every consumer already hides an empty field. */
  phone: "+250 788 317 824",
  phoneHref: "tel:+250788317824",
  email: "newlightacademy291@gmail.com",
  /* Two lines, as the footer block was built for. The street comes from the
     school's address as supplied; `plusCode` below decodes to 6GCG34Q6+832 =
     -1.911737, 30.110141, which OpenStreetMap reverse-geocodes to
     "KG 384 Street, Kinyinya, Gasabo District, City of Kigali" — so the street
     name and the plus code corroborate each other independently. The cell
     (Gasharu) comes from the school's NESA register entry and its own videos. */
  addressLines: ["KG 384 St, Kinyinya", "Gasabo, Kigali"],
  addressDetail: "Gasharu cell, near the Kinyinya bus station",
  plusCode: "34Q6+832, Kigali",
  coordinates: { lat: -1.911737, lng: 30.110141 },
  mapHref: "/location",

  /* Facebook is deliberately absent: no page has been confirmed as the
     school's, and linking the wrong one is worse than linking none. */
  socials: [
    {
      label: "YouTube",
      href: "https://www.youtube.com/channel/UCTLNM0vIwLKUanvf1mcvPmA",
      icon: "youtube",
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/new_light_academy01/",
      icon: "instagram",
    },
  ],
};

/**
 * The fields staff can change in the portal (School details). Server
 * components read the live values through `siteDetails()` in
 * `src/lib/server/site-details.ts`; `site` above holds the defaults.
 */
export type SiteDetails = Pick<SiteInfo, "phone" | "phoneHref" | "email" | "addressLines" | "addressDetail" | "socials">;

/** True when there is a number worth printing and linking. */
export function hasPhone(info: SiteDetails = site): boolean {
  return info.phone.length > 0 && info.phoneHref.length > 0;
}

export function hasEmail(info: SiteDetails = site): boolean {
  return info.email.length > 0;
}

export function hasAddress(info: SiteDetails = site): boolean {
  return info.addressLines.length > 0;
}

/** True once a location precise enough to put a pin on has been confirmed. */
export function hasCoordinates(): boolean {
  return site.coordinates !== null;
}

/**
 * External map link, built from the plus code rather than from a place ID: the
 * school has no Google Business listing, so a plus code is the only handle that
 * resolves to the right spot.
 */
export function mapSearchUrl(): string {
  const query = site.plusCode || site.addressLines.join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/**
 * Look a social account up by network instead of by array position, so removing
 * an unconfirmed account cannot silently repoint another link at the wrong one.
 */
export function socialByIcon(icon: SocialIcon, info: SiteDetails = site): SocialLink | undefined {
  return info.socials.find((social) => social.icon === icon);
}

/**
 * The school's own introduction video, from its YouTube channel
 * (@NewLightAcademy-x7v). Every video slot on the site plays this one, so a new
 * film is a one-line change here. `title` is the video's own YouTube title; it
 * names the iframe and the play button.
 */
export const schoolVideo = {
  id: "fEIQgX3muMQ",
  title: "New Light Academy where the better future begins",
} as const;
