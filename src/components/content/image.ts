/**
 * Props for next/image from an editable photo (src/lib/content/schema.ts).
 * No hooks and no "use client": server and client components can both use them.
 *
 * The original photo renders exactly as it did before it became editable. A
 * replacement keeps the slot's shape — the original's width and height, held
 * with an explicit aspect-ratio — and is cropped around the point staff chose,
 * so a photo of another shape can never change the layout.
 */
import type { CSSProperties } from "react";

import type { ContentImage } from "@/lib/content/schema";

/** For an <Image> with `width` and `height`. Spread it first; a `style` passed after replaces this one. */
export function imageProps(image: ContentImage): {
  src: string;
  alt: string;
  width: number;
  height: number;
  style?: CSSProperties;
} {
  const base = { src: image.src, alt: image.alt, width: image.width, height: image.height };
  if (!image.replaced) return base;
  return {
    ...base,
    style: { aspectRatio: `${image.width} / ${image.height}`, objectFit: "cover", objectPosition: image.focus },
  };
}

/** For an <Image fill>: the box gives the shape; a replacement is centred on its chosen point. */
export function fillImageProps(image: ContentImage): { src: string; alt: string; style?: CSSProperties } {
  const base = { src: image.src, alt: image.alt };
  return image.replaced ? { ...base, style: { objectPosition: image.focus } } : base;
}

/**
 * For VideoFrame's poster, a plain <img> (no image optimiser): the original file
 * as it always was; a replacement asked of Cloudinary at a poster's size and in
 * the browser's best format, kept in view around its chosen point.
 */
export function posterProps(image: ContentImage): { poster: string; posterPosition?: string } {
  if (!image.replaced) return { poster: image.src };
  return {
    poster: image.src.replace("/image/upload/c_limit,w_2400/", "/image/upload/c_limit,w_1280,f_auto,q_auto/"),
    posterPosition: image.focus,
  };
}
