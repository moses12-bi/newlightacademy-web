"use client";

import PortalError from "@/components/admin/PortalError";

/* A failure on a portal page, shown inside the portal (its menu stays). */
export default function PortalPageError(props: { error: Error & { digest?: string }; retry: () => void }) {
  return <PortalError {...props} />;
}
