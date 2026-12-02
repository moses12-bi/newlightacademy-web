/**
 * Renders editable text (src/lib/content/schema.ts). No hooks and no "use
 * client", so server and client components can both use these.
 *
 * Text without links or line breaks renders as the same single text node it was
 * before it became editable, so an unedited page is unchanged.
 */
import Link from "next/link";
import { Fragment } from "react";
import type { ReactNode } from "react";

/** `[words](address)`: the only markup staff can type. */
const LINK = /\[([^\]\n]{1,200})\]\(([^()\s]{1,500})\)/g;

/** A link only to a page of this site, an https page, an email address or a phone number. */
function safeHref(href: string): string | null {
  if (href.startsWith("/") && !href.startsWith("//") && !href.startsWith("/\\")) return href;
  if (/^https:\/\/[^\s/]+\.[^\s]+$/i.test(href)) return href;
  if (/^mailto:[^\s@]+@[^\s@]+$/i.test(href)) return href;
  if (/^tel:\+?[\d\s()-]{5,}$/i.test(href)) return href;
  return null;
}

function linked(line: string, keyBase: string, links: boolean): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const match of line.matchAll(LINK)) {
    const [whole, words, address] = match;
    const href = safeHref(address);
    if (!href) continue;
    const start = match.index ?? 0;
    if (start > last) out.push(line.slice(last, start));
    const key = `${keyBase}-${start}`;
    out.push(
      !links ? (
        words
      ) : href.startsWith("/") ? (
        <Link key={key} href={href}>
          {words}
        </Link>
      ) : (
        <a key={key} href={href} {...(href.startsWith("https:") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {words}
        </a>
      ),
    );
    last = start + whole.length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

/**
 * One block of text: a line break where the text has one, and `[words](/page)`
 * as links. Use it inside the element the text always sat in.
 *
 * `{ links: false }` where a link cannot work — text inside a link or a button,
 * or on the front of a flip card (the definition's field says `links: false`,
 * so the editor refuses links there): only the words show.
 */
export function inline(text: string, { links = true }: { links?: boolean } = {}): ReactNode {
  if (!text.includes("\n") && !text.includes("](")) return text;
  const lines = text.split("\n");
  return lines.map((line, index) => (
    <Fragment key={index}>
      {index > 0 ? <br /> : null}
      {linked(line, String(index), links)}
    </Fragment>
  ));
}

/** The paragraphs of a `paragraphs` field: an empty line separates two. */
export function paragraphsOf(text: string): string[] {
  return text
    .split(/\n[ \t]*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

/** A `paragraphs` field as `<p>` elements, each with `className` if given. */
export function Paragraphs({ text, className }: { text: string; className?: string }) {
  return (
    <>
      {paragraphsOf(text).map((paragraph, index) => (
        <p key={index} className={className}>
          {inline(paragraph)}
        </p>
      ))}
    </>
  );
}
