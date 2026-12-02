"use server";

/**
 * Saving the website's editable words and photos (/admin/pages). Like every
 * portal action it checks the session itself: Server Actions are public HTTP
 * endpoints. Open to every member of staff who can sign in.
 */
import { revalidatePath } from "next/cache";
import { after } from "next/server";

import { heroVideoFiles, heroVideoRenditions } from "@/components/content/video";
import { pageById } from "@/content/pages";
import { requireUser } from "@/lib/server/auth";
import { logActivity } from "@/lib/server/db";
import { cloudinaryCloud } from "@/lib/server/media";
import { parseSection, saveSection, sectionVersion, storedEdits, type SectionSaveResult } from "@/lib/server/page-content";

interface SavedVideo {
  src: string;
  width: number;
  height: number;
}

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

  /* Background videos in this section, and which of them are new uploads. */
  const before = storedEdits(page.id);
  const videos = Object.entries(section.fields)
    .filter(([, field]) => field.type === "video")
    .map(([key, field]) => ({ key, label: field.label, value: parsed.values[key] as Partial<SavedVideo> | null }))
    .filter((entry): entry is { key: string; label: string; value: SavedVideo } => !!entry.value?.src);
  for (const video of videos) {
    const stored = before[`${section.id}.${video.key}`] as Partial<SavedVideo> | undefined;
    if (stored?.src === video.value.src) continue;
    const refusal = await cloudinaryRefuses(heroVideoFiles(video.value.src, video.value.width, video.value.height).still);
    if (refusal) {
      return result(
        false,
        `${video.label}: the website cannot use this video (Cloudinary says: ${refusal}). It is most likely too large: use a shorter clip of at most 40 MB, filmed in HD rather than 4K.`,
      );
    }
  }

  saveSection(page, section, parsed.values);
  logActivity(user.id, "edited website content", `${page.title} › ${section.title}`);
  /* The whole site: a page's words can also appear elsewhere (the class photos on
     /careers, the menu on every page, the page title in the browser tab). */
  revalidatePath("/", "layout");

  /* An uploaded background video: ask Cloudinary for every version the page
     plays, after the reply, so they are made before the first visitor comes. */
  if (videos.length) {
    after(() => prepareVideos(videos.flatMap(({ value }) => heroVideoRenditions(value.src, value.width, value.height))));
  }

  return result(true, "Saved. The website shows it now.");
}

/**
 * Whether Cloudinary refuses to make a rendition of an upload — above all a
 * video too large to prepare on request (its free plan's limit is 40 MB). Its
 * reason, or null when it is made, still being made (423), or the check itself
 * could not be done: a save is only refused for a clear refusal.
 */
async function cloudinaryRefuses(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, { headers: { Range: "bytes=0-1023" }, signal: AbortSignal.timeout(30_000) });
    await response.body?.cancel();
    if (response.ok || response.status === 404 || response.status === 423) return null;
    return response.headers.get("x-cld-error") || `error ${response.status}`;
  } catch {
    return null;
  }
}

/** Requests the first kilobyte of each rendition; Cloudinary makes and keeps the whole file. */
async function prepareVideos(urls: string[]): Promise<void> {
  await Promise.allSettled(
    urls.map(async (url) => {
      const response = await fetch(url, { headers: { Range: "bytes=0-1023" }, signal: AbortSignal.timeout(120_000) });
      await response.body?.cancel();
    }),
  );
}
