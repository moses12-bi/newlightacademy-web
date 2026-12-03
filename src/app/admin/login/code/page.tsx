import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { CODE_MINUTES, currentUser, pendingSignIn } from "@/lib/server/auth";
import { site } from "@/lib/site";

import CodeForm from "./CodeForm";

export const metadata = { title: "Sign-in code" };

/**
 * The second step of signing in: the 6-digit code emailed after the right
 * password (src/lib/server/auth.ts, two-step sign-in).
 */
export default async function SignInCodePage() {
  if (await currentUser()) redirect("/admin");
  const pending = await pendingSignIn();
  if (!pending) redirect("/admin/login?code=expired");

  return (
    <div className="adm-login">
      <div className="adm-card adm-stack">
        <div className="adm-actions">
          <Image src="/images/fox-color.svg" alt="" width={48} height={44} unoptimized />
          <div>
            <h1>Check your email</h1>
            <p className="adm-muted">{site.name} staff portal</p>
          </div>
        </div>
        <p>
          We emailed a 6-digit sign-in code to <b>{pending.user.email}</b>. Type it in below; it works for {CODE_MINUTES}{" "}
          minutes.
        </p>
        <CodeForm />
        <p className="adm-small adm-muted">
          No email after a minute? Look in the spam folder, or send a new code.{" "}
          <Link href="/admin/login">Sign in with another account</Link>
        </p>
      </div>
    </div>
  );
}
