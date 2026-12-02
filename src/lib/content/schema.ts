/**
 * Editable website content: what a page's editable text and photos are (the
 * definitions in src/content/pages/) and the values a page renders. Shared by
 * the public pages, the portal's page editor (/admin/pages) and the store
 * (src/lib/server/page-content.ts). Types and plain data only, so it is safe
 * to import from server and client code alike.
 *
 * A definition's `default` is the wording and the photo the page had before it
 * became editable, so a page nobody has edited renders exactly as it always
 * did. Staff edits are stored as overrides; "Restore original" removes one.
 */
import { site } from "@/lib/site";

/** A photo: a file under /public (an original, in a definition) or an upload's Cloudinary URL. */
export interface ImageValue {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** CSS object-position ("50% 30%"): the point kept in view when the slot crops the photo. */
  focus?: string;
}

/**
 * A photo as a page renders it. `width` and `height` are always the slot's own
 * (the original photo's), so the layout never changes: a replacement of another
 * shape is cropped to the slot around `focus`.
 */
export interface ContentImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** True for an uploaded replacement. */
  replaced: boolean;
  focus: string;
}

interface FieldBase {
  /** What the field is, in the office's words ("Heading", "Photo", "Button text"). */
  label: string;
  /** One line of help under the field. */
  hint?: string;
}

/** One line: a heading, a label, a button. */
export interface TextField extends FieldBase {
  type: "text";
  default: string;
  max?: number;
}

/**
 * A block of text inside one element: a pressed Enter becomes a line break, and
 * `[words](/page)` becomes a link.
 */
export interface LinesField extends FieldBase {
  type: "lines";
  default: string;
  max?: number;
  /**
   * `false` where a link cannot work: text shown inside a link or a button, on the
   * front of a flip card, or in search results. The editor then refuses
   * `[words](/page)` and the page shows the words only.
   */
  links?: false;
}

/** Several paragraphs: an empty line starts a new one. Links as for `lines`. */
export interface ParagraphsField extends FieldBase {
  type: "paragraphs";
  default: string;
  max?: number;
  links?: false;
}

/** A bulleted list: one item per line. */
export interface ListField extends FieldBase {
  type: "list";
  default: readonly string[];
  maxItems?: number;
}

/** How a photo slot is shown, beyond its original file. */
interface PhotoOptions {
  /**
   * The photo is decoration — the words beside it say what it shows, or the page
   * hides its description — so the editor asks for no description.
   */
  decorative?: true;
  /**
   * The shape the page shows the photo in ("16 / 9"), when it is not the
   * original file's own shape. The editor's crop preview uses it.
   */
  shape?: string;
}

export interface ImageField extends FieldBase, PhotoOptions {
  type: "image";
  default: ImageValue;
}

export type ItemPart =
  | {
      readonly key: string;
      readonly label: string;
      readonly type: "text" | "lines" | "paragraphs";
      readonly max?: number;
      /** As for `lines` fields: `false` where a link cannot work. */
      readonly links?: false;
    }
  | ({ readonly key: string; readonly label: string; readonly type: "image" } & Readonly<PhotoOptions>);

/** A film on YouTube: its id, and the title a screen reader announces ("Play video: …"). */
export interface FilmValue {
  id: string;
  title: string;
}

/** A film on YouTube, played where the page has a play button. */
export interface YouTubeField extends FieldBase {
  type: "youtube";
  default: FilmValue;
}

/**
 * A background video: the site's own (its files are in the code, like the home
 * page's hero film) until staff upload another, which Cloudinary serves in the
 * sizes and formats the page needs, without sound.
 */
export interface VideoField extends FieldBase {
  type: "video";
  default: {
    /** One of the original's files, for the editor's player. */
    preview: string;
    width: number;
    height: number;
  };
}

/** A background video as a page renders it: the original, or an upload's Cloudinary address and size. */
export type ContentVideo = { replaced: false } | { replaced: true; src: string; width: number; height: number };

/** Repeated entries of the same shape: questions and answers, steps, cards. */
export interface ItemsField extends FieldBase {
  type: "items";
  /** What one entry is called in the editor ("Question", "Step", "Card"). */
  itemLabel: string;
  parts: readonly ItemPart[];
  default: readonly { readonly [key: string]: string | ImageValue }[];
  /** The layout has exactly this many: staff cannot add or remove entries. */
  fixed?: boolean;
  maxItems?: number;
}

export type FieldDef = TextField | LinesField | ParagraphsField | ListField | ImageField | YouTubeField | VideoField | ItemsField;

export interface SectionDef {
  /** Stable id: part of every stored key and the editor's anchor. Never rename one that has edits. */
  readonly id: string;
  /** The section as staff know it on the page ("Our community"). */
  readonly title: string;
  readonly description?: string;
  readonly fields: { readonly [key: string]: FieldDef };
}

export interface PageDef {
  /** Stable id: the store's key. Never rename one that has edits. */
  readonly id: string;
  /** The page's address, for the editor's "View page" link. */
  readonly path: string;
  /** The page as staff know it ("About", "Home page"). */
  readonly title: string;
  readonly sections: readonly SectionDef[];
}

type PartValue<P> = P extends { type: "image" } ? ContentImage : string;
type ItemValue<Parts extends readonly ItemPart[]> = { [P in Parts[number] as P["key"]]: PartValue<P> };

export type FieldValue<F> = F extends { type: "text" | "lines" | "paragraphs" }
  ? string
  : F extends { type: "list" }
    ? string[]
    : F extends { type: "image" }
      ? ContentImage
      : F extends { type: "youtube" }
        ? FilmValue
        : F extends { type: "video" }
          ? ContentVideo
          : F extends { type: "items"; parts: infer Parts extends readonly ItemPart[] }
            ? ItemValue<Parts>[]
            : never;

export type SectionValues<S extends SectionDef> = { [K in keyof S["fields"]]: FieldValue<S["fields"][K]> };

/** Everything a page renders, by section id and field key: `content.community.heading`. */
export type PageValues<P extends PageDef> = { [S in P["sections"][number] as S["id"]]: SectionValues<S> };

/** Declares a page's editable content. `const` keeps ids and keys literal, so a page's values are typed. */
export function definePage<const P extends PageDef>(page: P): P {
  return page;
}

/**
 * Words that stand for something the code knows, so text that names the school
 * keeps up if the name is ever changed in src/lib/site.ts.
 */
export const PLACEHOLDERS: readonly { token: string; value: string; meaning: string }[] = [
  { token: "{school}", value: site.name, meaning: "the school's name" },
  { token: "{motto}", value: site.motto, meaning: "the school's motto" },
];

export function expandPlaceholders(text: string): string {
  let out = text;
  for (const { token, value } of PLACEHOLDERS) out = out.split(token).join(value);
  return out;
}
