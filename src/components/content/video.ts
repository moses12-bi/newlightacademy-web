/**
 * The Cloudinary renditions of a background video staff uploaded in the portal
 * (a `video` field, src/lib/content/schema.ts): what the home page's hero plays
 * in place of the site's own film. Plain functions, for server and client code.
 *
 * Shapes and sizes follow the site's own film (scripts/encode-hero-video.cjs):
 * a wide cut 1280px across, a 600px one for phones — a square from the middle
 * of a landscape clip, the whole frame of an upright one, so it frames like the
 * still — and a still of the first frame shown until the video plays. VP9 where
 * the browser plays it, H.264 everywhere else, and no sound (ac_none; the upload
 * itself is stored without sound too, src/lib/server/media.ts). Cloudinary makes
 * each rendition the first time it is asked for and keeps it; the editor checks
 * the still and asks for every rendition when the video is saved
 * (src/app/admin/content-actions.ts).
 */

export interface VideoFile {
  src: string;
  type: string;
}

export interface HeroVideoFiles {
  wide: VideoFile[];
  /** For phones: the hero there is 590px tall, at least as tall as it is wide. */
  square: VideoFile[];
  still: string;
}

/** The upload's address with a transformation added and the file type changed. */
function rendition(src: string, transformation: string, extension: string): string {
  return src.replace("/video/upload/", `/video/upload/${transformation}/`).replace(/\.[A-Za-z0-9]+$/, `.${extension}`);
}

const WIDE = "ac_none,c_limit,w_1280,q_auto";
const SQUARE = "ac_none,c_fill,ar_1:1,g_center,w_600,q_auto";
const UPRIGHT = "ac_none,c_limit,w_600,q_auto";

export function heroVideoFiles(src: string, width: number, height: number): HeroVideoFiles {
  const phone = height >= width ? UPRIGHT : SQUARE;
  return {
    wide: [
      { src: rendition(src, `${WIDE},vc_vp9`, "webm"), type: "video/webm" },
      { src: rendition(src, `${WIDE},vc_h264`, "mp4"), type: "video/mp4" },
    ],
    square: [
      { src: rendition(src, `${phone},vc_vp9`, "webm"), type: "video/webm" },
      { src: rendition(src, `${phone},vc_h264`, "mp4"), type: "video/mp4" },
    ],
    still: rendition(src, "so_0,c_limit,w_1920,q_auto", "jpg"),
  };
}

/** Every rendition of an upload the hero may ask for. */
export function heroVideoRenditions(src: string, width: number, height: number): string[] {
  const files = heroVideoFiles(src, width, height);
  return [...files.wide, ...files.square].map((file) => file.src).concat(files.still);
}
