/**
 * The Cloudinary renditions of a background video staff uploaded in the portal
 * (a `video` field, src/lib/content/schema.ts): what the home page's hero plays
 * in place of the site's own film. Plain functions, for server and client code.
 *
 * Shapes and sizes follow the site's own film (scripts/encode-hero-video.cjs):
 * a wide cut 1280px across, a square 600px one for phones, and a still of the
 * first frame shown until the video plays. VP9 where the browser plays it,
 * H.264 everywhere else, and never any sound (ac_none). Cloudinary makes each
 * rendition the first time it is asked for and keeps it; the editor asks for
 * them all just after a save (src/app/admin/content-actions.ts), so the first
 * visitor does not wait.
 */

export interface VideoFile {
  src: string;
  type: string;
}

/** The upload's address with a transformation added and the file type changed. */
function rendition(src: string, transformation: string, extension: string): string {
  return src.replace("/video/upload/", `/video/upload/${transformation}/`).replace(/\.[A-Za-z0-9]+$/, `.${extension}`);
}

const WIDE = "ac_none,c_limit,w_1280,q_auto";
const SQUARE = "ac_none,c_fill,ar_1:1,g_center,w_600,q_auto";

export function heroVideoFiles(src: string): { wide: VideoFile[]; square: VideoFile[]; still: string } {
  return {
    wide: [
      { src: rendition(src, `${WIDE},vc_vp9`, "webm"), type: "video/webm" },
      { src: rendition(src, `${WIDE},vc_h264`, "mp4"), type: "video/mp4" },
    ],
    square: [
      { src: rendition(src, `${SQUARE},vc_vp9`, "webm"), type: "video/webm" },
      { src: rendition(src, `${SQUARE},vc_h264`, "mp4"), type: "video/mp4" },
    ],
    still: rendition(src, "so_0,c_limit,w_1920,q_auto", "jpg"),
  };
}

/** Every rendition of an upload the hero may ask for. */
export function heroVideoRenditions(src: string): string[] {
  const files = heroVideoFiles(src);
  return [...files.wide, ...files.square].map((file) => file.src).concat(files.still);
}
