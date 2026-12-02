"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { Role } from "@/lib/server/auth";

/* `adminOnly` hides a link from Editors. It only tidies the menu: the pages and
   actions behind it refuse Editors themselves (requireAdmin). */
const ITEMS = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/pages", label: "Website pages" },
  { href: "/admin/blog", label: "Blog" },
  { href: "/admin/social", label: "Social media" },
  { href: "/admin/applications", label: "Applications", countKey: "applications" },
  { href: "/admin/careers", label: "Careers" },
  { href: "/admin/gallery", label: "Gallery" },
  { href: "/admin/staff", label: "Staff" },
  { href: "/admin/site", label: "School details" },
  { href: "/admin/reviews", label: "Reviews", countKey: "reviews" },
  { href: "/admin/inbox", label: "Inbox", countKey: "inbox" },
  { href: "/admin/email", label: "Email" },
  { href: "/admin/users", label: "Users", adminOnly: true },
  { href: "/admin/settings", label: "Settings", adminOnly: true },
  { href: "/admin/account", label: "My account" },
] as const;

export default function AdminNav({
  counts,
  role,
}: {
  counts: { inbox: number; reviews: number; applications: number };
  role: Role;
}) {
  const pathname = usePathname();
  return (
    <nav className="adm-nav" aria-label="Portal">
      {ITEMS.filter((item) => !("adminOnly" in item) || role === "admin").map((item) => {
        const active = "exact" in item ? pathname === item.href : pathname.startsWith(item.href);
        const count = "countKey" in item ? counts[item.countKey] : 0;
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}>
            {item.label}
            {count > 0 ? <span className="adm-count" aria-label={`${count} new`}>{count}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
