"use client";

import { useState } from "react";

import MediaField from "@/components/admin/MediaField";
import type { MediaValue } from "@/components/admin/MediaField";
import type { ImageValue } from "@/lib/content/schema";

/**
 * A photo of the website page editor with its description, kept together: a new
 * photo starts with an empty description (the old one described the old photo),
 * and going back to the original brings the original's description back.
 * Decorative photos have no description to write.
 */
export default function PhotoField({
  name,
  label,
  value,
  original,
  hint,
  decorative,
  shape,
}: {
  name: string;
  label: string;
  value: ImageValue;
  original: ImageValue;
  hint?: string;
  decorative?: boolean;
  shape?: string;
}) {
  const [alt, setAlt] = useState(value.alt);
  const [fresh, setFresh] = useState(false);

  const onChange = (next: MediaValue) => {
    if (next.url === original.src) {
      setAlt(original.alt);
      setFresh(false);
    } else if (next.url && next.url !== value.src) {
      setAlt("");
      setFresh(true);
    }
  };

  return (
    <div className="adm-content-photo">
      <MediaField
        name={name}
        label={label}
        accept="image/*"
        initial={{ url: value.src, type: "image", width: value.width, height: value.height }}
        focus={value.focus ?? ""}
        cropAspect={shape ?? `${original.width} / ${original.height}`}
        previewLabel="How the page shows it"
        original={{ url: original.src, width: original.width, height: original.height }}
        onChange={onChange}
        hint={hint ?? "A photo of any shape works: the page crops it to the shape shown, around the point you choose."}
      />
      {decorative ? null : (
        <label className="adm-field">
          <span>Photo description</span>
          <input type="text" name={`${name}_alt`} value={alt} onChange={(event) => setAlt(event.target.value)} maxLength={300} />
          <small>
            {fresh
              ? "Say what the new photo shows, for people who cannot see it."
              : "Say what the photo shows, for people who cannot see it."}
          </small>
        </label>
      )}
    </div>
  );
}
