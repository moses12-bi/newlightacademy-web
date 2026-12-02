import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { passwordResetUser } from "@/lib/server/auth";
import { site } from "@/lib/site";

import ResetPasswordForm from "./ResetPasswordForm";

export const metadata: Metadata = {
  title: "Choose a new password",
  /* The link's token is in this page's address: never pass it on in a Referer header. */
  referrer: "no-referrer",
};

/**
 * Where an emailed reset link lands. Public, like the sign-in page (src/proxy.ts
 * lets it through): the link's token is what grants the change, and only for
 * the account it was sent to.
 */
export default async function ResetPasswordPage({ searchParams }: PageProps<"/admin/reset-password">) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : "";
  const user = passwordResetUser(token);

  return (
    <div className="adm-login">
      <div className="adm-card adm-stack">
        <div className="adm-actions">
          <Image src="/images/fox-color.svg" alt="" width={48} height={44} unoptimized />
          <div>
            {/* An invited account has no password yet: this is its first. */}
            <h1>{user?.invited ? "Welcome — choose a password for your account" : "Choose a new password"}</h1>
            <p className="adm-muted">{site.name} staff portal</p>
          </div>
        </div>
        {user ? (
          <>
            <p>
              For <strong>{user.email}</strong>. Saving it signs this account out everywhere it is signed in.
            </p>
            <ResetPasswordForm token={token} email={user.email} />
          </>
        ) : (
          <p className="adm-flash adm-flash--warn">
            This link has expired, has already been used, or was replaced by a newer one.
          </p>
        )}
        <p className="adm-small">
          <Link href="/admin/forgot-password">Ask for a new link</Link> · <Link href="/admin/login">Back to sign in</Link>
        </p>
      </div>
    </div>
  );
}
