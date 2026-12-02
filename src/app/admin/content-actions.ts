"use server";

/**
 * Saving the website's editable words and photos (/admin/pages). Like every
 * portal action it checks the session itself: Server Actions are public HTTP
 * endpoints. Open to every member of staff who can sign in.
 */
import { revalidatePath } from "next/cache";

import { pageById } from "@/content/pages";
import { requireUser } from "@/lib/server/auth";
import { logActivity } from "@/lib/server/db";
import { cloudinaryCloud } from "@/lib/server/media";
import { parseSection, saveSection, sectionVersion, type SectionSaveResult } from "@/lib/server/page-content";

const result = (ok: boolean, message: string): SectionSaveResult => ({ ok, message, at: Date.now() });

/**
 * Saves one section of one page and says how it went. It does not redirect: the
 * revalidation below refreshes the editor in place, so whatever staff are still
 * typing in the page's other sections stays as it is.
 */
export async function savePageSectionAction(_prev: SectionSaveResult | null, form: FormData): Promise<SectionSaveResult> {
  const user = await requireUser();
  const page = pageById(String(form.get("page") ?? ""));
  const section = page?.sections.find((candidate) => candidate.id === String(form.get("section") ?? ""));
  if (!page || !section) return result(false, "That page or section no longer exists. Reload the page and try again.");

  /* Someone saved this section after this form was opened: saving it now would
     quietly undo their change. */
  if (String(form.get("version") ?? "") !== sectionVersion(page, section)) {
    return result(
      false,
      "Someone saved this section after you opened the page, and saving now would undo their change. Copy anything you typed, reload the page, and make your change again.",
    );
  }

  const parsed = parseSection(page, section, form, cloudinaryCloud());
  if (!parsed.ok) return result(false, parsed.error);

  saveSection(page, section, parsed.values);
  logActivity(user.id, "edited website content", `${page.title} › ${section.title}`);
  /* The whole site: a page's words can also appear elsewhere (the class photos on
     /careers, the menu on every page, the page title in the browser tab). */
  revalidatePath("/", "layout");
  return result(true, "Saved. The website shows it now.");
}
