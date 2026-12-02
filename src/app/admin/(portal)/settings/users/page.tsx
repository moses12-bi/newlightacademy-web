import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/server/auth";

/* Staff accounts moved to Users (/admin/users). This address stays for old bookmarks. */
export default async function OldStaffAccountsPage() {
  await requireAdmin("Only administrators can open Users.");
  redirect("/admin/users");
}
