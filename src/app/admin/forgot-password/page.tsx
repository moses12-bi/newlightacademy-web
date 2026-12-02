import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { currentUser, RESET_LINK_MINUTES } from "@/lib/server/auth";
import { mailConfigured } from "@/lib/server/mail";
import { site } from "@/lib/site";

import ForgotPasswordForm from "./ForgotPasswordForm";

export const metadata = { title: "Forgot your password?" };

/**
 * Public, like the sign-in page (src/proxy.ts lets it through). After a request
 * it shows one answer for every address — whether or not an account has it.
 */
export default async function ForgotPasswordPage({ searchParams }: PageProps<"/admin/forgot-password">) {
  if (await currentUser()) redirect("/admin");
  const params = await searchParams;
  const sent = params.sent === "1";

  return (
    <div className="adm-login">
      <div className="adm-card adm-stack">
        <div className="adm-actions">
          <Image src="/images/fox-color.svg" alt="" width={48} height={44} unoptimized />
          <div>
            <h1>Forgot your password?</h1>
            <p className="adm-muted">{site.name} staff portal</p>
          </div>
        </div>
        {sent ? (
          <>
            <p role="status" className="adm-flash adm-flash--ok">
              If that address belongs to a staff account, a link to choose a new password is on its way. It works
              once, within {RESET_LINK_MINUTES} minutes. Nothing after a few minutes? Check the spam folder, or{" "}
              <Link href="/admin/forgot-password">ask again</Link>.
            </p>
            {/* A pending invitation is never replaced from this page (requestPasswordResetAction). */}
            <p className="adm-small">
              Invited, and not signed in yet? Use the link in the invitation email, or ask an Administrator to send
              a new one.
            </p>
          </>
        ) : mailConfigured() ? (
          <>
            <p>Enter the email address you sign in with, and we will email you a link to choose a new password.</p>
            <ForgotPasswordForm />
          </>
        ) : (
          <p className="adm-flash adm-flash--warn">
            Reset links cannot be sent yet, because the portal&apos;s outgoing email is not set up (Settings → Email).
            Until it is, an Administrator can remove your account and add it again with a temporary password
            (Users).
          </p>
        )}
        <p className="adm-small">
          <Link href="/admin/login">Back to sign in</Link>
        </p>
      </div>
    </div>
  );
}
