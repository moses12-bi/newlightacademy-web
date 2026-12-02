/**
 * The store behind editable page content (src/lib/content/schema.ts).
 *
 * Each page's edits are one JSON document in the `content` table, under
 * `page:<page id>`, keyed "<section id>.<field key>". Only what staff have
 * changed is stored; every other field is its definition's default. A stored
 * value that no longer fits its definition (the code changed under it) is
 * ignored rather than trusted, and the default shows instead.
 *
 * Photos: an upload is stored by its address. A slot that keeps its original
 * photo stores no address at all — only which original it was and the words
 * describing it — so a photo later swapped in the code reaches every page, and
 * a description written for the old photo is dropped with it.
 *
 * At build time pages render the defaults — the build has no database — and the
 * first request after a deploy brings the edits back, exactly as for the other
 * portal-managed content.
 */
import crypto from "node:crypto";

import type {
  ContentImage,
  ContentVideo,
  FieldDef,
  FilmValue,
  ImageValue,
  ItemsField,
  PageDef,
  PageValues,
  SectionDef,
  VideoField,
  YouTubeField,
} from "@/lib/content/schema";
import { expandPlaceholders } from "@/lib/content/schema";

import { getContent, isBuildPhase, setContent } from "./db";

type Stored = Record<string, unknown>;

/**
 * A photo as stored. `src: ""` is the slot's original photo, `original` the file
 * it was when staff saved (its description only applies to that file).
 */
interface StoredImage {
  src: string;
  alt: string;
  original?: string;
  width?: number;
  height?: number;
  focus?: string;
}
type StoredRow = Record<string, string | StoredImage>;

const storeKey = (pageId: string) => `page:${pageId}`;
const fieldKey = (sectionId: string, key: string) => `${sectionId}.${key}`;

/** What staff have changed on a page; empty at build time or if the database cannot be read. */
export function storedEdits(pageId: string): Stored {
  if (isBuildPhase()) return {};
  try {
    return getContent<Stored>(storeKey(pageId)) ?? {};
  } catch (error) {
    console.warn(`[content] could not read the edits for "${pageId}"; showing the original wording:`, error);
    return {};
  }
}

/* ------------------------------------------------------------ photos -- */

const isString = (value: unknown): value is string => typeof value === "string";

/** Longest photo address accepted: Cloudinary's own are about 100 characters. */
const MAX_URL = 500;

/** Photo formats every browser shows and the image optimiser reads; not SVG, PDF or HEIC. */
const WEB_PHOTO = /\.(?:jpe?g|png|webp|avif)$/i;

/** An upload's path after `/image/upload/`: the version, then folders and the file — no transformations. */
const UPLOAD_PATH = /^v\d+(?:\/[A-Za-z0-9_-][A-Za-z0-9_.-]*)+$/;

/** Video files Cloudinary accepts from phones and cameras; visitors only ever get its own renditions. */
const VIDEO_FILE = /\.(?:mp4|mov|m4v|webm|avi|mkv|3gp)$/i;

/**
 * Whether `url` is a photo (or, with kind "video", a video) uploaded to a
 * Cloudinary account, exactly as its uploader received it:
 * `https://res.cloudinary.com/<cloud>/<kind>/upload/v<n>/<folders>/<file>`.
 * Nothing the URL parser would rewrite (dot segments in any spelling,
 * backslashes, user names), no query or fragment, no transformation before the
 * version. With `cloud`, only that account's uploads.
 */
function isUpload(url: string, cloud?: string, kind: "image" | "video" = "image"): boolean {
  if (url.length > MAX_URL) return false;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.href !== url || parsed.origin !== "https://res.cloudinary.com") return false;
  if (parsed.username || parsed.password || parsed.search || parsed.hash) return false;
  const match = parsed.pathname.match(/^\/([A-Za-z0-9_-]+)\/(image|video)\/upload\/(.+)$/);
  return !!match && match[2] === kind && (cloud === undefined || match[1] === cloud) && UPLOAD_PATH.test(match[3]);
}

/* ------------------------------------------------------------ videos -- */

/** A background video as stored: `src: ""` is the site's own; an upload has its address and size. */
interface StoredVideo {
  src: string;
  width?: number;
  height?: number;
}

function asStoredVideo(value: unknown): StoredVideo | undefined {
  if (!value || typeof value !== "object") return undefined;
  const o = value as Record<string, unknown>;
  if (!isString(o.src)) return undefined;
  if (o.src === "") return { src: "" };
  if (!isUpload(o.src, undefined, "video") || !VIDEO_FILE.test(o.src)) return undefined;
  const width = Number(o.width);
  const height = Number(o.height);
  return width > 0 && height > 0 ? { src: o.src, width, height } : undefined;
}

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

/** The id of a YouTube film from any of its usual links (watch, youtu.be, shorts, embed, live) or the id itself. */
function youtubeId(text: string): string | null {
  const value = text.trim();
  if (YOUTUBE_ID.test(value)) return value;
  let url: URL;
  try {
    url = new URL(/^[a-z]+:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase().replace(/^(www|m|music)\./, "");
  let id: string | null = null;
  if (host === "youtu.be") id = url.pathname.split("/")[1] ?? null;
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") id = url.searchParams.get("v");
    else id = url.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/]+)/)?.[1] ?? null;
  }
  return id && YOUTUBE_ID.test(id) ? id : null;
}

function asFilm(value: unknown): FilmValue | undefined {
  if (!value || typeof value !== "object") return undefined;
  const o = value as Record<string, unknown>;
  return isString(o.id) && YOUTUBE_ID.test(o.id) && isString(o.title) && o.title ? { id: o.id, title: o.title } : undefined;
}

function toContentVideo(value: StoredVideo): ContentVideo {
  return value.src ? { replaced: true, src: value.src, width: value.width ?? 0, height: value.height ?? 0 } : { replaced: false };
}

/** A focus point as the uploader writes it ("50% 20%"), or "" for anything else. */
function validFocus(text: unknown): string {
  if (!isString(text)) return "";
  const match = text.match(/^(\d{1,3})% (\d{1,3})%$/);
  return match && Number(match[1]) <= 100 && Number(match[2]) <= 100 ? text : "";
}

/** The slot's original photo, described in `alt`. */
const keptOriginal = (original: ImageValue, alt: string): StoredImage => ({ src: "", original: original.src, alt });

function asStoredImage(value: unknown): StoredImage | undefined {
  if (!value || typeof value !== "object") return undefined;
  const o = value as Record<string, unknown>;
  if (!isString(o.src) || !isString(o.alt)) return undefined;
  if (o.src === "") return { src: "", alt: o.alt, ...(isString(o.original) ? { original: o.original } : {}) };
  /* A site file is always the original (an early way of storing it). */
  if (o.src.startsWith("/")) return { src: "", alt: o.alt, original: o.src };
  if (!isUpload(o.src) || !WEB_PHOTO.test(o.src)) return undefined;
  const width = Number(o.width);
  const height = Number(o.height);
  if (!(width > 0 && height > 0)) return undefined;
  const focus = validFocus(o.focus);
  return { src: o.src, alt: o.alt, width, height, ...(focus ? { focus } : {}) };
}

/** The original photo of an entry's image part: that entry's, or the first entry's for an added one. */
function originalImage(field: ItemsField, key: string, index: number): ImageValue {
  const row = field.default[index] ?? field.default[0];
  return row[key] as ImageValue;
}

/**
 * A stored photo with its file and size filled in: the original's where it is
 * the original. `originals` are the photos an entry list started with, so a kept
 * original stays with its entry when an earlier entry is removed.
 */
function resolveImage(value: StoredImage, original: ImageValue, originals?: readonly ImageValue[]): ImageValue {
  if (!value.src) {
    const file = originals?.find((candidate) => candidate.src === value.original) ?? original;
    /* Swapped in the code since: the new photo comes with its own description. */
    return { ...file, alt: value.original === file.src ? value.alt : file.alt };
  }
  return { src: value.src, alt: value.alt, width: value.width ?? 0, height: value.height ?? 0, ...(value.focus ? { focus: value.focus } : {}) };
}

/** The original photos of an entry list's image part, in order. */
const originalsOf = (field: ItemsField, key: string): ImageValue[] => field.default.map((row) => row[key] as ImageValue);

/**
 * Uploads can be far larger than any slot; ask Cloudinary for at most 2400px so
 * the image optimiser never has to fetch a full camera original.
 */
function sizedUpload(src: string): string {
  return src.replace("/image/upload/", "/image/upload/c_limit,w_2400/");
}

function toContentImage(value: StoredImage, original: ImageValue, originals?: readonly ImageValue[]): ContentImage {
  const image = resolveImage(value, original, originals);
  if (!value.src) {
    return { src: image.src, alt: expandPlaceholders(image.alt), width: image.width, height: image.height, replaced: false, focus: "" };
  }
  return {
    src: sizedUpload(image.src),
    alt: expandPlaceholders(image.alt),
    width: original.width,
    height: original.height,
    replaced: true,
    /* No point chosen: the same automatic framing as the uploader's preview
       (MediaField) — portrait photos from near the top, others from the middle. */
    focus: image.focus || (image.height > image.width ? "50% 20%" : "50% 50%"),
  };
}

/* ------------------------------------------------------ stored values -- */

/** A stored entry, with any part added to the definition since filled in from the original entry. */
function asRow(field: ItemsField, value: unknown, index: number): StoredRow | undefined {
  if (!value || typeof value !== "object") return undefined;
  const source = value as Record<string, unknown>;
  const fallback = field.default[index] ?? field.default[0];
  const row: StoredRow = {};
  for (const part of field.parts) {
    if (part.type === "image") {
      const original = fallback[part.key] as ImageValue;
      const image = source[part.key] === undefined ? keptOriginal(original, original.alt) : asStoredImage(source[part.key]);
      if (!image) return undefined;
      row[part.key] = image;
    } else {
      row[part.key] = isString(source[part.key]) ? (source[part.key] as string) : (fallback[part.key] as string);
    }
  }
  return row;
}

/** A stored value if it still fits the field; undefined if not (the default is used instead). */
function fitting(field: FieldDef, value: unknown): unknown {
  switch (field.type) {
    case "text":
    case "lines":
    case "paragraphs":
      return isString(value) ? value : undefined;
    case "list":
      return Array.isArray(value) && value.every(isString) ? value : undefined;
    case "image":
      return asStoredImage(value);
    case "youtube":
      return asFilm(value);
    case "video":
      return asStoredVideo(value);
    case "items": {
      if (!Array.isArray(value)) return undefined;
      const rows = value.map((row, index) => asRow(field, row, index));
      if (rows.some((row) => row === undefined)) return undefined;
      if (field.fixed && rows.length !== field.default.length) return undefined;
      return rows;
    }
  }
}

/** A field's default in the stored form: original photos by reference. */
function defaultStored(field: FieldDef): unknown {
  switch (field.type) {
    case "image":
      return keptOriginal(field.default, field.default.alt);
    case "video":
      return { src: "" } satisfies StoredVideo;
    case "items":
      return field.default.map((row) => {
        const out: StoredRow = {};
        for (const part of field.parts) {
          const value = row[part.key];
          out[part.key] = part.type === "image" ? keptOriginal(value as ImageValue, (value as ImageValue).alt) : (value as string);
        }
        return out;
      });
    default:
      return field.default;
  }
}

/* ---------------------------------------------------------- rendering -- */

function render(field: FieldDef, value: unknown): unknown {
  switch (field.type) {
    case "text":
    case "lines":
    case "paragraphs":
      return expandPlaceholders(value as string);
    case "list":
      return (value as readonly string[]).map(expandPlaceholders);
    case "image":
      return toContentImage(value as StoredImage, field.default);
    case "youtube":
      return { id: (value as FilmValue).id, title: expandPlaceholders((value as FilmValue).title) } satisfies FilmValue;
    case "video":
      return toContentVideo(value as StoredVideo);
    case "items":
      return (value as readonly StoredRow[]).map((row, index) => {
        const out: Record<string, unknown> = {};
        for (const part of field.parts) {
          out[part.key] =
            part.type === "image"
              ? toContentImage(row[part.key] as StoredImage, originalImage(field, part.key, index), originalsOf(field, part.key))
              : expandPlaceholders(row[part.key] as string);
        }
        return out;
      });
  }
}

/**
 * Everything a page shows, by section and field: what staff saved where they
 * changed something, the original everywhere else.
 */
export function pageContent<P extends PageDef>(page: P): PageValues<P> {
  const stored = storedEdits(page.id);
  const out: Record<string, Record<string, unknown>> = {};
  for (const section of page.sections) {
    const values: Record<string, unknown> = {};
    for (const [key, field] of Object.entries(section.fields)) {
      values[key] = render(field, fitting(field, stored[fieldKey(section.id, key)]) ?? defaultStored(field));
    }
    out[section.id] = values;
  }
  return out as PageValues<P>;
}

/* ------------------------------------------------------------- editor -- */

export interface EditorField {
  key: string;
  field: FieldDef;
  /** As staff typed it (placeholders such as {school} not filled in); photos with their file and size. */
  value: unknown;
  /** Changed from the original. */
  edited: boolean;
}

export interface EditorSection {
  section: SectionDef;
  fields: EditorField[];
  /** Changes whenever what is stored for the section changes (see sectionVersion). */
  version: string;
}

/** A background video as the editor shows it: the upload, or the original's preview file. */
export interface EditorVideo {
  src: string;
  width: number;
  height: number;
}

/** A stored value as the editor shows it: photos and videos resolved to their files. */
function forEditor(field: FieldDef, value: unknown): unknown {
  if (field.type === "image") return resolveImage(value as StoredImage, field.default);
  if (field.type === "video") {
    const video = value as StoredVideo;
    return (video.src ? { src: video.src, width: video.width ?? 0, height: video.height ?? 0 } : { ...field.default, src: field.default.preview }) as EditorVideo;
  }
  if (field.type === "items") {
    return (value as readonly StoredRow[]).map((row, index) => {
      const out: Record<string, string | ImageValue> = {};
      for (const part of field.parts) {
        out[part.key] =
          part.type === "image"
            ? resolveImage(row[part.key] as StoredImage, originalImage(field, part.key, index), originalsOf(field, part.key))
            : (row[part.key] as string);
      }
      return out;
    });
  }
  return value;
}

function versionOf(stored: Stored, section: SectionDef): string {
  const mine = Object.keys(section.fields).map((key) => [key, stored[fieldKey(section.id, key)] ?? null]);
  return crypto.createHash("sha256").update(JSON.stringify(mine)).digest("base64url").slice(0, 16);
}

/** A fingerprint of what is stored for a section: a save refuses a form opened before someone else's save. */
export function sectionVersion(page: PageDef, section: SectionDef): string {
  return versionOf(storedEdits(page.id), section);
}

/** Every section of a page as the editor shows it. */
export function editorSections(page: PageDef): EditorSection[] {
  const stored = storedEdits(page.id);
  return page.sections.map((section) => ({
    section,
    version: versionOf(stored, section),
    fields: Object.entries(section.fields).map(([key, field]) => {
      const saved = fitting(field, stored[fieldKey(section.id, key)]);
      return { key, field, value: forEditor(field, saved ?? defaultStored(field)), edited: saved !== undefined };
    }),
  }));
}

/** How many fields on a page differ from the original. */
export function editedCount(page: PageDef): number {
  const stored = storedEdits(page.id);
  let count = 0;
  for (const section of page.sections) {
    for (const [key, field] of Object.entries(section.fields)) {
      if (fitting(field, stored[fieldKey(section.id, key)]) !== undefined) count += 1;
    }
  }
  return count;
}

/* ----------------------------------------------------- reading a form -- */

const LIMITS = { text: 300, lines: 2000, paragraphs: 8000, listItem: 400, listItems: 40, items: 60, alt: 300 };

/** `[words](address)` as staff type it — whether or not the address is one a link may go to. */
const LINK_SYNTAX = /\[[^\]\n]*\]\([^)\n]*\)/;

type Parsed = { ok: true; value: unknown } | { ok: false; error: string };

interface ParseContext {
  /** The school's Cloudinary account ("" when uploads are not set up). */
  cloud: string;
  /** Uploads already on this page, by address: they stay valid as they are. */
  uploads: Map<string, StoredImage>;
  videos: Map<string, StoredVideo>;
}

function normalise(text: string): string {
  return text.replace(/\r\n?/g, "\n");
}

interface TextRules {
  type: "text" | "lines" | "paragraphs";
  label: string;
  max?: number;
  links: boolean;
  /** What to tell staff when the box is empty. */
  whenEmpty: string;
}

function parseText(raw: string, rules: TextRules): Parsed {
  const { type, label } = rules;
  let value = normalise(raw);
  if (type === "text") value = value.replace(/\s*\n\s*/g, " ").trim();
  else if (type === "lines") value = value.split("\n").map((line) => line.trim()).join("\n").replace(/^\n+|\n+$/g, "");
  else value = value.split("\n").map((line) => line.trimEnd()).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  const limit = rules.max ?? LIMITS[type];
  if (!value) return { ok: false, error: `${label} cannot be left empty. ${rules.whenEmpty}` };
  if (value.length > limit) return { ok: false, error: `${label} is ${value.length} characters long; the most it can hold is ${limit}.` };
  if (!rules.links && LINK_SYNTAX.test(value)) {
    return { ok: false, error: `${label}: links do not work in this box. Write just the words, without the [ ] and ( ) parts.` };
  }
  return { ok: true, value };
}

/** What to say about an empty top-level field. */
const emptyAdvice = (edited: boolean) =>
  edited
    ? 'Type the words to show, or tick "Restore original" to go back to the original wording.'
    : "Type the words to show, or reload the page to undo your change.";

interface PhotoRules {
  label: string;
  original: ImageValue;
  /** For an entry list: all the originals of this photo, any of which an entry may hold. */
  originals?: readonly ImageValue[];
  decorative: boolean;
}

/**
 * A photo field's inputs: the uploader's hidden `<name>_url/_type/_width/_height/_focus`
 * and the description `<name>_alt`. The photo is the slot's original, an upload
 * already on this page, or a new upload to the school's own account — nothing else.
 */
function parseImage(form: FormData, name: string, rules: PhotoRules, ctx: ParseContext): Parsed {
  const { label, original, decorative } = rules;
  const get = (suffix: string) => {
    const value = form.get(`${name}_${suffix}`);
    return typeof value === "string" ? value.trim() : "";
  };
  const url = get("url");
  const typed = normalise(get("alt")).replace(/\s*\n\s*/g, " ");
  if (typed.length > LIMITS.alt) return { ok: false, error: `${label}: the description can be at most ${LIMITS.alt} characters.` };
  if (get("type") === "video") return { ok: false, error: `${label}: please choose a photo, not a video.` };
  const describe = `${label}: please say what the photo shows in "Photo description", for people who cannot see it.`;

  /* An original: an empty value, the original itself, or any file of the site's own. */
  if (!url || url.startsWith("/")) {
    const file = rules.originals?.find((candidate) => candidate.src === url) ?? original;
    if (decorative) return { ok: true, value: keptOriginal(file, file.alt) };
    if (file.alt && !typed) return { ok: false, error: describe };
    return { ok: true, value: keptOriginal(file, typed) };
  }

  const alt = decorative ? "" : typed;
  const focus = validFocus(get("focus"));
  const kept = ctx.uploads.get(url);
  if (kept) {
    if (!decorative && original.alt && !alt) return { ok: false, error: describe };
    return { ok: true, value: { src: url, alt, width: kept.width, height: kept.height, ...(focus ? { focus } : {}) } };
  }

  if (!ctx.cloud || !isUpload(url, ctx.cloud)) return { ok: false, error: `${label}: only photos uploaded here can be used.` };
  if (!WEB_PHOTO.test(url)) return { ok: false, error: `${label}: please upload the photo as a JPG, PNG or WebP file.` };
  const width = Math.round(Number(get("width")));
  const height = Math.round(Number(get("height")));
  if (!(width > 0 && width <= 20000 && height > 0 && height <= 20000)) {
    return { ok: false, error: `${label}: the upload did not report its size. Please upload it again.` };
  }
  if (!decorative && original.alt && !alt) return { ok: false, error: describe };
  return { ok: true, value: { src: url, alt, width, height, ...(focus ? { focus } : {}) } };
}

/** A YouTube film's inputs: the link (`<name>`) and the title (`<name>_title`). */
function parseFilm(form: FormData, name: string, field: YouTubeField): Parsed {
  const id = youtubeId(String(form.get(name) ?? ""));
  if (!id) {
    return { ok: false, error: `${field.label}: paste the film's YouTube link, for example https://www.youtube.com/watch?v=… or https://youtu.be/….` };
  }
  const title = normalise(String(form.get(`${name}_title`) ?? "")).replace(/\s*\n\s*/g, " ").trim();
  if (!title) return { ok: false, error: `${field.label}: the title cannot be left empty. Screen readers announce it on the play button.` };
  if (title.length > 150) return { ok: false, error: `${field.label}: the title is ${title.length} characters long; the most it can hold is 150.` };
  return { ok: true, value: { id, title } satisfies FilmValue };
}

/**
 * A background video's inputs: the uploader's hidden `<name>_url/_type/_width/_height`.
 * The site's own video, a video already on this page, or a new upload to the
 * school's own account — nothing else.
 */
function parseVideo(form: FormData, name: string, field: VideoField, ctx: ParseContext): Parsed {
  const get = (suffix: string) => {
    const value = form.get(`${name}_${suffix}`);
    return typeof value === "string" ? value.trim() : "";
  };
  const url = get("url");
  if (!url || url === field.default.preview || url.startsWith("/")) return { ok: true, value: { src: "" } satisfies StoredVideo };
  if (get("type") === "image") return { ok: false, error: `${field.label}: please choose a video, not a photo.` };
  const kept = ctx.videos.get(url);
  if (kept) return { ok: true, value: kept };
  if (!ctx.cloud || !isUpload(url, ctx.cloud, "video")) return { ok: false, error: `${field.label}: only videos uploaded here can be used.` };
  if (!VIDEO_FILE.test(url)) return { ok: false, error: `${field.label}: please upload an MP4, MOV or WebM video.` };
  const width = Math.round(Number(get("width")));
  const height = Math.round(Number(get("height")));
  if (!(width > 0 && width <= 20000 && height > 0 && height <= 20000)) {
    return { ok: false, error: `${field.label}: the upload did not report its size. Please upload it again.` };
  }
  return { ok: true, value: { src: url, width, height } satisfies StoredVideo };
}

/** The input name of an entry's part: `<field>:<index>:<part>`. */
export const itemInputName = (field: string, index: number, part: string) => `${field}:${index}:${part}`;

function parseItems(form: FormData, key: string, field: ItemsField, ctx: ParseContext): Parsed {
  const count = Math.min(Number(form.get(`${key}:count`)) || 0, LIMITS.items + 1);
  const rows: StoredRow[] = [];
  for (let index = 0; index < count; index++) {
    if (!field.fixed && form.get(itemInputName(key, index, "_remove")) === "on") continue;
    const texts = field.parts.filter((part) => part.type !== "image");
    const blank = texts.every((part) => !String(form.get(itemInputName(key, index, part.key)) ?? "").trim());
    /* The spare entry the editor adds at the end, left empty: nothing to add. */
    const spare = !field.fixed && index === count - 1;
    if (spare && blank) continue;
    /* Named as the editor names it. */
    const entry = spare ? `The new ${field.itemLabel.toLowerCase()}` : `${field.itemLabel} ${index + 1}`;
    const row: StoredRow = {};
    for (const part of field.parts) {
      const label = `${entry}, ${part.label.toLowerCase()}`;
      const parsed =
        part.type === "image"
          ? parseImage(
              form,
              itemInputName(key, index, part.key),
              { label, original: originalImage(field, part.key, index), originals: originalsOf(field, part.key), decorative: !!part.decorative },
              ctx,
            )
          : parseText(String(form.get(itemInputName(key, index, part.key)) ?? ""), {
              type: part.type,
              label,
              max: part.max,
              links: part.type !== "text" && part.links !== false,
              whenEmpty: field.fixed ? "Fill it in." : `Fill it in, or tick "Remove" to take this ${field.itemLabel.toLowerCase()} out.`,
            });
      if (!parsed.ok) return parsed;
      row[part.key] = parsed.value as string | StoredImage;
    }
    rows.push(row);
  }
  if (field.fixed && rows.length !== field.default.length) {
    return { ok: false, error: `${field.label} must keep its ${field.default.length} entries.` };
  }
  if (rows.length === 0) return { ok: false, error: `${field.label} needs at least one ${field.itemLabel.toLowerCase()}.` };
  if (rows.length > (field.maxItems ?? LIMITS.items)) {
    return { ok: false, error: `${field.label} can hold at most ${field.maxItems ?? LIMITS.items} entries.` };
  }
  return { ok: true, value: rows };
}

/** Every upload stored on a page, by address: photos and videos. */
function storedUploads(page: PageDef, stored: Stored): Pick<ParseContext, "uploads" | "videos"> {
  const uploads = new Map<string, StoredImage>();
  const videos = new Map<string, StoredVideo>();
  const add = (value: unknown) => {
    const image = asStoredImage(value);
    if (image?.src) uploads.set(image.src, image);
  };
  for (const section of page.sections) {
    for (const [key, field] of Object.entries(section.fields)) {
      const value = stored[fieldKey(section.id, key)];
      if (field.type === "image") add(value);
      if (field.type === "video") {
        const video = asStoredVideo(value);
        if (video?.src) videos.set(video.src, video);
      }
      if (field.type === "items" && Array.isArray(value)) {
        for (const row of value) for (const part of field.parts) if (part.type === "image" && row && typeof row === "object") add((row as Record<string, unknown>)[part.key]);
      }
    }
  }
  return { uploads, videos };
}

/**
 * Reads one section of the editor's form. Field inputs are named by field key
 * (photos and entries add suffixes); `reset:<key>` ticked means "Restore
 * original", returned as null. `cloud` is the school's Cloudinary account
 * ("" when uploads are not set up).
 */
export function parseSection(
  page: PageDef,
  section: SectionDef,
  form: FormData,
  cloud: string,
): { ok: true; values: Record<string, unknown | null> } | { ok: false; error: string } {
  const stored = storedEdits(page.id);
  const ctx: ParseContext = { cloud, ...storedUploads(page, stored) };
  const values: Record<string, unknown | null> = {};
  for (const [key, field] of Object.entries(section.fields)) {
    if (form.get(`reset:${key}`) === "on") {
      values[key] = null;
      continue;
    }
    const edited = fitting(field, stored[fieldKey(section.id, key)]) !== undefined;
    let parsed: Parsed;
    switch (field.type) {
      case "text":
      case "lines":
      case "paragraphs":
        parsed = parseText(String(form.get(key) ?? ""), {
          type: field.type,
          label: field.label,
          max: field.max,
          links: field.type !== "text" && field.links !== false,
          whenEmpty: emptyAdvice(edited),
        });
        break;
      case "list": {
        const items = normalise(String(form.get(key) ?? ""))
          .split("\n")
          .map((line) => line.replace(/^\s*[-•*]\s+/, "").trim())
          .filter(Boolean);
        const limit = field.maxItems ?? LIMITS.listItems;
        if (items.length === 0) parsed = { ok: false, error: `${field.label} needs at least one item. ${emptyAdvice(edited)}` };
        else if (items.length > limit) parsed = { ok: false, error: `${field.label} can hold at most ${limit} items.` };
        else if (items.some((item) => item.length > LIMITS.listItem)) {
          parsed = { ok: false, error: `${field.label}: each item can be at most ${LIMITS.listItem} characters.` };
        } else if (items.some((item) => LINK_SYNTAX.test(item))) {
          parsed = { ok: false, error: `${field.label}: links do not work in a list. Write just the words, without the [ ] and ( ) parts.` };
        } else parsed = { ok: true, value: items };
        break;
      }
      case "image":
        parsed = parseImage(form, key, { label: field.label, original: field.default, decorative: !!field.decorative }, ctx);
        break;
      case "youtube":
        parsed = parseFilm(form, key, field);
        break;
      case "video":
        parsed = parseVideo(form, key, field, ctx);
        break;
      case "items":
        parsed = parseItems(form, key, field, ctx);
        break;
    }
    if (!parsed.ok) return { ok: false, error: parsed.error };
    values[key] = parsed.value;
  }
  return { ok: true, values };
}

/* ------------------------------------------------------------- saving -- */

/** Key order does not matter for "is this the original?" */
function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a as object).filter((k) => (a as Record<string, unknown>)[k] !== undefined);
  const kb = Object.keys(b as object).filter((k) => (b as Record<string, unknown>)[k] !== undefined);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => same((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
}

/**
 * Saves one section: a value equal to the original, or null ("Restore
 * original"), removes the stored edit so the page follows the code again.
 */
export function saveSection(page: PageDef, section: SectionDef, values: Record<string, unknown | null>): void {
  const stored = { ...storedEdits(page.id) };
  for (const [key, field] of Object.entries(section.fields)) {
    if (!(key in values)) continue;
    const value = values[key];
    const name = fieldKey(section.id, key);
    if (value === null || same(value, defaultStored(field))) delete stored[name];
    else stored[name] = value;
  }
  setContent(storeKey(page.id), stored);
}

/** The outcome of saving a section, as the editor shows it beside the button. */
export interface SectionSaveResult {
  ok: boolean;
  message: string;
  /** When: two identical results in a row still show as new. */
  at: number;
}
