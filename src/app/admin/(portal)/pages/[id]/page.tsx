import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import FieldEditor from "@/components/admin/content/FieldEditor";
import SectionForm from "@/components/admin/content/SectionForm";
import Flash from "@/components/admin/Flash";
import { pageById } from "@/content/pages";
import { PLACEHOLDERS } from "@/lib/content/schema";
import { requireUser } from "@/lib/server/auth";
import { mediaConfigured } from "@/lib/server/media";
import { editorSections } from "@/lib/server/page-content";
import { siteUrl } from "@/lib/server/settings";

import { savePageSectionAction } from "../../../content-actions";
import "../editor.css";

export async function generateMetadata({ params }: PageProps<"/admin/pages/[id]">): Promise<Metadata> {
  const page = pageById((await params).id);
  return { title: page ? `Edit ${page.title}` : "Page not found" };
}

/**
 * One page's words and photos, a form per section (SectionForm). Each section
 * saves on its own (content-actions.ts) and the website shows it at once.
 */
export default async function EditWebsitePage({ params, searchParams }: PageProps<"/admin/pages/[id]">) {
  const me = await requireUser();
  const page = pageById((await params).id);
  if (!page) notFound();
  const flash = await searchParams;

  return (
    <>
      <div className="adm-head">
        <div>
          <Link href="/admin/pages" className="adm-small">
            ← Website pages
          </Link>
          <h1>{page.title}</h1>
          <p>Each section saves on its own, and the website shows the change straight away.</p>
        </div>
        <a href={`${siteUrl()}${page.path}`} target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn--ghost">
          View the page
        </a>
      </div>
      <Flash ok={flash.ok} error={flash.error} />

      {page.sections.length > 1 ? (
        <nav className="adm-content-toc" aria-label="Sections of this page">
          {page.sections.map((section) => (
            <a key={section.id} href={`#${section.id}`}>
              {section.title}
            </a>
          ))}
        </nav>
      ) : null}

      <details className="adm-card adm-content-help">
        <summary>Writing tips</summary>
        <ul>
          <li>
            In a large box, press Enter for a new line. Where the box says so, leave an empty line to start a new
            paragraph. Headings, button words and other one-line boxes stay on one line.
          </li>
          <li>
            Where a box says &ldquo;Links work here&rdquo;, write <code>[the words to click](/page-address)</code> to make a
            link — for example <code>[how to apply](/how-to-apply)</code>, or a full address starting with https://.
          </li>
          <li>Nothing changes on the website until you press &ldquo;Save this section&rdquo;.</li>
          {PLACEHOLDERS.map((placeholder) => (
            <li key={placeholder.token}>
              <code>{placeholder.token}</code> shows {placeholder.meaning} ({placeholder.value}).
            </li>
          ))}
          <li>&ldquo;Restore original&rdquo; puts back the wording or photo the page had before anyone changed it.</li>
        </ul>
      </details>

      {mediaConfigured() ? null : (
        <p className="adm-flash adm-flash--warn">
          {me.role === "admin" ? (
            <>
              Photos cannot be uploaded until Cloudinary is set up (
              <Link href="/admin/settings#cloudinary">Settings → Integrations</Link>). Text can be changed now.
            </>
          ) : (
            "Photos cannot be uploaded until an Administrator sets up Cloudinary. Text can be changed now."
          )}
        </p>
      )}

      {editorSections(page).map(({ section, fields, version }) => (
        <section key={section.id} id={section.id} className="adm-card adm-stack adm-content-section">
          <div>
            <h2>{section.title}</h2>
            {section.description ? <p className="adm-muted adm-small">{section.description}</p> : null}
          </div>
          <SectionForm action={savePageSectionAction} page={page.id} section={section.id} version={version}>
            {fields.map((entry) => (
              <FieldEditor key={entry.key} entry={entry} />
            ))}
          </SectionForm>
        </section>
      ))}
    </>
  );
}
