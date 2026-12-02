"use client";

import PortalError from "@/components/admin/PortalError";

/* A failure on the sign-in, forgot-password or reset-password pages. */
export default function AdminError(props: { error: Error & { digest?: string }; retry: () => void }) {
  return <PortalError {...props} />;
}
