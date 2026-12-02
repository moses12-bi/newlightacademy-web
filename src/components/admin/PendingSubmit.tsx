"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

/**
 * The submit button of a plain `<form action={serverAction}>`, greyed out while
 * its form is being sent. For a slow action such as sending an email: without
 * it nothing seems to happen, a second click runs the action again, and a
 * second emailed link replaces the first.
 */
export default function PendingSubmit({
  children,
  pendingLabel,
  className = "adm-btn",
}: {
  children: ReactNode;
  pendingLabel: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}
