"use client";

import { startTransition, useActionState, useCallback } from "react";
import type { FormEvent, ReactNode } from "react";

import { STALE_PAGE, unlessStale } from "@/components/admin/stale-page";
import { useHydrated } from "@/components/admin/useHydrated";

export type FormAction = (previous: string | null, form: FormData) => Promise<string | null>;

/**
 * A form bound to a Server Action that returns an error message (or redirects
 * on success). Submitting through `onSubmit` rather than `<form action>` keeps
 * what the user typed when the action reports a problem — React resets a form
 * after an `action` submission.
 *
 * Until the page's script has loaded, that handler does not exist and the
 * browser would send the form itself — as a GET, with everything typed (a
 * password, a whole page of text) in the address bar. So the form says
 * method="post" and the submit button waits for hydration.
 *
 * A page opened before the portal was updated cannot run its action any more:
 * the form says so instead of failing (stale-page.ts).
 */
export default function ActionForm({
  action,
  submitLabel,
  pendingLabel = "Working…",
  children,
  className = "adm-form",
  extraButtons,
  confirm,
}: {
  action: FormAction;
  submitLabel: string;
  pendingLabel?: string;
  children: ReactNode;
  className?: string;
  extraButtons?: ReactNode;
  confirm?: string;
}) {
  const run = useCallback(
    (previous: string | null, form: FormData) => unlessStale(() => action(previous, form), () => STALE_PAGE),
    [action],
  );
  const [error, formAction, pending] = useActionState(run, null);
  const hydrated = useHydrated();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (confirm && !window.confirm(confirm)) return;
    const data = new FormData(event.currentTarget);
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    if (submitter?.name) data.set(submitter.name, submitter.value);
    startTransition(() => formAction(data));
  };

  return (
    <form className={className} method="post" onSubmit={onSubmit} noValidate>
      {error ? (
        <p role="alert" className="adm-flash adm-flash--error">
          {error}
        </p>
      ) : null}
      {children}
      <div className="adm-actions">
        <button type="submit" className="adm-btn" disabled={pending || !hydrated}>
          {pending ? pendingLabel : submitLabel}
        </button>
        {extraButtons}
      </div>
    </form>
  );
}
