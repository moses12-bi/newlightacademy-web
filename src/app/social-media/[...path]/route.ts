import { cloudinaryCloud } from "@/lib/server/media";

/** What TikTok photo posts need: plain photos. Nothing a browser would run (SVG, HTML, PDF). */
const PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const notFound = () => new Response("Not found", { status: 404, headers: { "X-Content-Type-Options": "nosniff" } });

/**
 * Serves the school's Cloudinary photos from this site's own domain. TikTok
 * only pulls photos from a domain verified in its developer portal, and
 * res.cloudinary.com cannot be verified — newlight-academy.rw can.
 *
 * Only photos in the school's own cloud are reachable, and only as photos:
 * anything staff upload is served from the portal's own domain here, so a file
 * a browser could run as a page (an SVG with a script, say) must never come
 * back as itself — it would run with a signed-in Administrator's session.
 */
export async function GET(_request: Request, ctx: RouteContext<"/social-media/[...path]">) {
  const { path } = await ctx.params;
  const cloud = cloudinaryCloud();
  if (!cloud || path[0] !== "image" || path[1] !== "upload" || path.some((part) => part === ".." || part === "." || part === "")) {
    return notFound();
  }
  const upstream = await fetch(`https://res.cloudinary.com/${cloud}/${path.map(encodeURIComponent).join("/")}`, { cache: "no-store" });
  const type = (upstream.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (!upstream.ok || !upstream.body || !PHOTO_TYPES.has(type)) {
    /* Release the connection, but do not wait: Next's fetch can hand back a
       branch of a split stream, whose cancel only settles with the other's. */
    upstream.body?.cancel().catch(() => {});
    return notFound();
  }
  return new Response(upstream.body, {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
