"use client";

import { useRef, useState } from "react";
import type { MouseEvent } from "react";

import { uploadToCloudinary } from "@/lib/admin/upload";

export interface MediaValue {
  url: string;
  type: "none" | "image" | "video";
  width: number;
  height: number;
}

/**
 * Uploads a photo or video straight from the browser to Cloudinary (see
 * `lib/admin/upload.ts`), then exposes the result to the surrounding form as
 * hidden inputs: `<name>_url`, `<name>_type`,
 * `<name>_width`, `<name>_height` — and, with `focus`, `<name>_focus`: the point
 * of the photo that must stay in view when the website crops it (clicked on the
 * preview, stored as a CSS object-position such as "50% 20%").
 */
export default function MediaField({
  name,
  label,
  accept = "image/*,video/*",
  initial,
  onChange,
  hint,
  focus,
  cropAspect = "5 / 3",
  previewLabel = "How the blog card shows it",
  emptyHint = "No photo — press Save to keep it that way. The website shows the school crest in its place.",
  original,
  purpose = "media",
  maxMB,
}: {
  name: string;
  label: string;
  accept?: string;
  initial?: MediaValue;
  onChange?: (value: MediaValue) => void;
  hint?: string;
  /** Enables the focal-point picker; the value is the saved focus ("" = automatic). */
  focus?: string;
  /** Shape of the crop preview shown with the focal-point picker. */
  cropAspect?: string;
  /** Caption over the crop preview. */
  previewLabel?: string;
  /** Shown with the focal-point picker when there is no photo. */
  emptyHint?: string;
  /**
   * A slot that always has a photo (the website page editor): its original.
   * "Remove" becomes "Use the original photo", and the focal-point picker is
   * offered only for an upload — the original is already framed by the page.
   */
  original?: { url: string; width: number; height: number; type?: "image" | "video" };
  /** How Cloudinary files it (src/lib/server/media.ts): "video" is a background video, stored without sound. */
  purpose?: "media" | "gallery" | "video";
  /** The largest file the slot can use, in MB: anything bigger is refused before it uploads. */
  maxMB?: number;
}) {
  const [focusPoint, setFocusPoint] = useState(focus ?? "");
  const [value, setValue] = useState<MediaValue>(initial ?? { url: "", type: "none", width: 0, height: 0 });
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  /* Automatic framing: portrait photos from near the top, others from the middle. */
  const effectiveFocus = focusPoint || (value.height > value.width ? "50% 20%" : "50% 50%");

  const pickFocus = (event: MouseEvent<HTMLImageElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = Math.round(((event.clientX - box.left) / box.width) * 100);
    const y = Math.round(((event.clientY - box.top) / box.height) * 100);
    setFocusPoint(`${Math.min(100, Math.max(0, x))}% ${Math.min(100, Math.max(0, y))}%`);
  };

  const update = (next: MediaValue) => {
    setFocusPoint("");
    setValue(next);
    onChange?.(next);
  };

  const upload = async (file: File) => {
    if (maxMB && file.size > maxMB * 1024 * 1024) {
      setError(
        `This file is ${Math.ceil(file.size / (1024 * 1024))} MB; the website can use files of up to ${maxMB} MB. Use a shorter clip, or film in HD rather than 4K.`,
      );
      if (input.current) input.current.value = "";
      return;
    }
    setError("");
    setProgress(0);
    try {
      update(await uploadToCloudinary(file, setProgress, purpose));
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : String(uploadError));
    } finally {
      setProgress(null);
      if (input.current) input.current.value = "";
    }
  };

  const isOriginal = !!original && value.url === original.url;

  return (
    <div className="adm-field" data-uploading={progress !== null ? "true" : undefined}>
      <span>{label}</span>
      <div className="adm-media">
        {value.url ? (
          value.type === "video" ? (
            <video src={value.url} controls preload="metadata" />
          ) : (
            focus !== undefined && !isOriginal ? (
              <div className="adm-focus">
                <div className="adm-focus__pick">
                  {/* eslint-disable-next-line @next/next/no-img-element -- click-to-pick is a pointer convenience; framing also works automatically */}
                  <img src={value.url} alt="" onClick={pickFocus} title="Tap or click the part of the photo that must stay visible" />
                  <span
                    className="adm-focus__dot"
                    style={{ left: effectiveFocus.split(" ")[0], top: effectiveFocus.split(" ")[1] }}
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <small className="adm-hint">{previewLabel}</small>
                  <div className="adm-focus__crop" style={{ aspectRatio: cropAspect }}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- crop preview */}
                    <img src={value.url} alt="" style={{ objectPosition: effectiveFocus }} />
                  </div>
                  <small className="adm-hint">
                    Tap or click the part of the full photo that must stay visible — a face, for example.
                    {focusPoint ? (
                      <>
                        {" "}
                        <button type="button" className="adm-linkbtn" onClick={() => setFocusPoint("")}>
                          Reset to automatic
                        </button>
                      </>
                    ) : null}
                  </small>
                </div>
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- a preview of an arbitrary upload
              <img src={value.url} alt="" />
            )
          )
        ) : null}
        {progress !== null ? (
          <div className="adm-progress" aria-label={`Uploading ${progress}%`}>
            <div style={{ width: `${progress}%` }} />
          </div>
        ) : null}
        <div className="adm-actions">
          <label className="adm-btn adm-btn--ghost adm-btn--sm">
            {value.url ? "Replace" : "Upload"}
            <input
              ref={input}
              type="file"
              accept={accept}
              className="sr-only"
              disabled={progress !== null}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void upload(file);
              }}
            />
          </label>
          {original ? (
            !isOriginal ? (
              <button
                type="button"
                className="adm-btn adm-btn--ghost adm-btn--sm"
                onClick={() => update({ url: original.url, type: original.type ?? "image", width: original.width, height: original.height })}
              >
                {original.type === "video" ? "Use the original video" : "Use the original photo"}
              </button>
            ) : null
          ) : value.url ? (
            <button type="button" className="adm-btn adm-btn--danger adm-btn--sm" onClick={() => update({ url: "", type: "none", width: 0, height: 0 })}>
              Remove
            </button>
          ) : null}
          {progress !== null ? <span className="adm-small adm-muted">Uploading… {progress}%</span> : null}
        </div>
        {!value.url && focus !== undefined && !original ? (
          <small className="adm-hint">{emptyHint}</small>
        ) : null}
        {error ? <p className="adm-flash adm-flash--error">{error}</p> : null}
        {hint ? <small className="adm-hint">{hint}</small> : null}
      </div>
      <input type="hidden" name={`${name}_url`} value={value.url} />
      <input type="hidden" name={`${name}_type`} value={value.type} />
      <input type="hidden" name={`${name}_width`} value={value.width || ""} />
      <input type="hidden" name={`${name}_height`} value={value.height || ""} />
      {focus !== undefined ? <input type="hidden" name={`${name}_focus`} value={value.url && !isOriginal ? focusPoint : ""} /> : null}
    </div>
  );
}
