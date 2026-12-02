"use client";

import { useEffect } from "react";

import { isStalePage } from "@/components/admin/stale-page";

/**
 * What a portal page shows when something on it fails (the error.tsx files
 * under src/app/admin). Most often that is a button pressed on a page opened
 * before the portal was updated: the server no longer knows the page's
 * actions, and the only way on is to reload it.
 */
export default function PortalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const stale = isStalePage(error);

  return (
    <section className="adm-card adm-stack" role="alert" style={{ margin: "24px auto", maxWidth: 640 }}>
      <h1>{stale ? "The portal has been updated" : "Something went wrong"}</h1>
      <p>
        {stale
          ? "This page was opened before the update, so it can no longer save anything. Reload it to carry on."
          : "This page could not finish what it was doing. Reload it and try again; if it keeps happening, tell an Administrator."}
      </p>
      <div className="adm-actions">
        <button type="button" className="adm-btn" onClick={() => window.location.reload()}>
          Reload the page
        </button>
        {stale ? null : (
          <button type="button" className="adm-btn adm-btn--ghost" onClick={() => retry()}>
            Try again
          </button>
        )}
      </div>
    </section>
  );
}
