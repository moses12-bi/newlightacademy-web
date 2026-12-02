"use client";

import { Fragment, startTransition, useActionState, useCallback, useState } from "react";
import type { FormEvent, KeyboardEvent, ReactNode } from "react";

import { STALE_PAGE, unlessStale } from "@/components/admin/stale-page";
import { useHydrated } from "@/components/admin/useHydrated";
import type { SectionSaveResult } from "@/lib/server/page-content";

/** One-line boxes, where the browser would otherwise send the form on Enter. */
const ONE_LINE = new Set(["text", "email", "url", "tel", "search", "number"]);

/**
 * The form of one section of the website page editor.
 *
 * - The outcome shows beside the Save button, where the person who pressed it is
 *   looking, not at the top of a section several screens tall.
 * - Saving does not reload the page: the action revalidates, the editor comes
 *   back from the server, and only this section's fields are rebuilt — keyed by
 *   `version`, which changes when what is stored for the section changes. What
 *   staff are still typing in the page's other sections is left alone.
 * - A photo still uploading must finish before the section can be saved.
 * - Enter in a one-line box does not publish the section.
 * - Until the page's script has loaded, the button stays disabled: the form
 *   would otherwise be sent by the browser itself (method="post" keeps it out
 *   of the address bar even then).
 * - A page opened before the portal was updated cannot save: it says so, and
 *   what was typed stays on screen (stale-page.ts).
 */
export default function SectionForm({
  action,
  page,
  section,
  version,
  children,
}: {
  action: (previous: SectionSaveResult | null, form: FormData) => Promise<SectionSaveResult>;
  page: string;
  section: string;
  version: string;
  children: ReactNode;
}) {
  const save = useCallback(
    (previous: SectionSaveResult | null, form: FormData) =>
      unlessStale(
        () => action(previous, form),
        (): SectionSaveResult => ({ ok: false, message: STALE_PAGE, at: Date.now() }),
      ),
    [action],
  );
  const [result, formAction, pending] = useActionState(save, null);
  const [waiting, setWaiting] = useState(false);
  const hydrated = useHydrated();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (form.querySelector('[data-uploading="true"]')) {
      setWaiting(true);
      return;
    }
    setWaiting(false);
    const data = new FormData(form);
    startTransition(() => formAction(data));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    const target = event.target;
    if (event.key === "Enter" && target instanceof HTMLInputElement && ONE_LINE.has(target.type)) event.preventDefault();
  };

  const message = waiting
    ? { ok: false, text: "A photo is still uploading. Wait for it to finish, then save." }
    : result && !pending
      ? { ok: result.ok, text: result.message }
      : null;

  return (
    <form className="adm-form" method="post" onSubmit={onSubmit} onKeyDown={onKeyDown} noValidate>
      <input type="hidden" name="page" value={page} />
      <input type="hidden" name="section" value={section} />
      <input type="hidden" name="version" value={version} />
      <Fragment key={version}>{children}</Fragment>
      <div className="adm-actions adm-content-save">
        <button type="submit" className="adm-btn" disabled={pending || !hydrated}>
          {pending ? "Saving…" : "Save this section"}
        </button>
        {message ? (
          <p
            key={result?.at ?? "waiting"}
            role={message.ok ? "status" : "alert"}
            className={`adm-flash adm-flash--${message.ok ? "ok" : "error"} adm-content-result`}
          >
            {message.text}
          </p>
        ) : null}
      </div>
    </form>
  );
}
