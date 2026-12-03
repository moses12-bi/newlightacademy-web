import { currentUser, signOut } from "@/lib/server/auth";

/**
 * The open portal's check-in (IdleSignOut): sent at most once a minute while
 * someone is working on a page — typing, clicking, scrolling — so a long piece
 * of writing does not count as inactivity. Answers 401 once the session is gone.
 */
export async function POST() {
  return (await currentUser()) ? new Response(null, { status: 204 }) : Response.json({ error: "Signed out." }, { status: 401 });
}

/** Signs this browser out: the portal calls it after 30 minutes without activity. */
export async function DELETE() {
  await signOut();
  return new Response(null, { status: 204 });
}
