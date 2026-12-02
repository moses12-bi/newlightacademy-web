/**
 * One field of the website page editor (/admin/pages/[id]), as plain form
 * inputs named the way src/lib/server/page-content.ts `parseSection` reads
 * them. A server component; photos use PhotoField (the portal's uploader with
 * the photo's description).
 */
import PhotoField from "@/components/admin/content/PhotoField";
import MediaField from "@/components/admin/MediaField";
import type { FieldDef, FilmValue, ImageValue, ItemPart, ItemsField } from "@/lib/content/schema";
import { itemInputName, type EditorField, type EditorVideo } from "@/lib/server/page-content";

const watchLink = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/**
 * The largest background video accepted: Cloudinary's free plan prepares videos
 * of up to 40 MB as they are asked for, and refuses larger ones.
 */
const MAX_VIDEO_MB = 40;

function rowsFor(text: string, min: number, max: number): number {
  const lines = text.split("\n").reduce((n, line) => n + Math.max(1, Math.ceil(line.length / 90)), 0);
  return Math.min(max, Math.max(min, lines + 1));
}

/** The original wording, for comparison and as the "Restore original" target. */
function originalText(field: FieldDef): string {
  switch (field.type) {
    case "text":
    case "lines":
    case "paragraphs":
      return field.default;
    case "list":
      return field.default.join("\n");
    case "image":
      return field.default.alt ? `Photo: ${field.default.alt}` : "The original photo";
    case "youtube":
      return `${field.default.title}\n${watchLink(field.default.id)}`;
    case "video":
      return "The website's own video";
    case "items":
      return field.default
        .map((row, index) =>
          [`${field.itemLabel} ${index + 1}`, ...field.parts.filter((part) => part.type !== "image").map((part) => `  ${row[part.key] as string}`)].join("\n"),
        )
        .join("\n");
  }
}

function Restore({ name, field }: { name: string; field: FieldDef }) {
  return (
    <div className="adm-content-restore">
      <label className="adm-check adm-small">
        <input type="checkbox" name={`reset:${name}`} /> Restore original
      </label>
      <details className="adm-small">
        <summary>Show the original</summary>
        <p className="adm-content-original">{originalText(field)}</p>
      </details>
    </div>
  );
}

function Label({ text, edited }: { text: string; edited: boolean }) {
  return (
    <span>
      {text} {edited ? <span className="adm-pill">Edited</span> : null}
    </span>
  );
}

/** The line of help under a text box: the field's own hint, then how the box works. */
function Help({ hint, paragraphs, links }: { hint?: string; paragraphs?: boolean; links?: boolean }) {
  const notes = [hint, paragraphs ? "Leave an empty line between paragraphs." : "", links ? "Links work here." : ""].filter(Boolean);
  return notes.length ? <small>{notes.join(" ")}</small> : null;
}

function Part({ fieldKey, index, part, value, original }: { fieldKey: string; index: number; part: ItemPart; value: string | ImageValue | undefined; original: ImageValue | undefined }) {
  const name = itemInputName(fieldKey, index, part.key);
  if (part.type === "image") {
    const fallback = original ?? { src: "", alt: "", width: 0, height: 0 };
    return (
      <PhotoField
        name={name}
        label={part.label}
        value={(value as ImageValue | undefined) ?? fallback}
        original={fallback}
        decorative={part.decorative}
        shape={part.shape}
      />
    );
  }
  const text = (value as string | undefined) ?? "";
  return (
    <label className="adm-field">
      <span>{part.label}</span>
      {part.type === "text" ? (
        <input type="text" name={name} defaultValue={text} maxLength={part.max ?? 300} />
      ) : (
        <textarea name={name} defaultValue={text} rows={rowsFor(text, part.type === "paragraphs" ? 4 : 2, 14)} />
      )}
      {part.type === "text" ? null : <Help paragraphs={part.type === "paragraphs"} links={part.links !== false} />}
    </label>
  );
}

function Items({ name, field, rows, edited }: { name: string; field: ItemsField; rows: readonly Record<string, string | ImageValue>[]; edited: boolean }) {
  const shown = field.fixed ? rows : [...rows, {}];
  return (
    <fieldset className="adm-content-items">
      <legend>
        <Label text={field.label} edited={edited} />
      </legend>
      {field.hint ? <small className="adm-hint">{field.hint}</small> : null}
      {shown.map((row, index) => {
        const spare = !field.fixed && index === rows.length;
        return (
          <div key={index} className={`adm-content-item${spare ? " adm-content-item--spare" : ""}`}>
            <div className="adm-content-item__head">
              <b>{spare ? `Add a ${field.itemLabel.toLowerCase()}` : `${field.itemLabel} ${index + 1}`}</b>
              {!field.fixed && !spare ? (
                <label className="adm-check adm-small">
                  <input type="checkbox" name={itemInputName(name, index, "_remove")} /> Remove
                </label>
              ) : null}
            </div>
            {spare ? <small className="adm-hint">Fill this in to add one more; leave it empty to add nothing.</small> : null}
            {field.parts.map((part) => (
              <Part
                key={part.key}
                fieldKey={name}
                index={index}
                part={part}
                value={(row as Record<string, string | ImageValue>)[part.key]}
                original={part.type === "image" ? ((field.default[index] ?? field.default[0])?.[part.key] as ImageValue | undefined) : undefined}
              />
            ))}
          </div>
        );
      })}
      <input type="hidden" name={`${name}:count`} value={shown.length} />
    </fieldset>
  );
}

export default function FieldEditor({ entry }: { entry: EditorField }) {
  const { key, field, value, edited } = entry;
  let input;
  switch (field.type) {
    case "text":
      input = (
        <label className="adm-field">
          <Label text={field.label} edited={edited} />
          <input type="text" name={key} defaultValue={value as string} maxLength={field.max ?? 300} />
          <Help hint={field.hint} />
        </label>
      );
      break;
    case "lines":
    case "paragraphs": {
      const text = value as string;
      input = (
        <label className="adm-field">
          <Label text={field.label} edited={edited} />
          <textarea name={key} defaultValue={text} rows={rowsFor(text, field.type === "paragraphs" ? 5 : 2, 20)} />
          <Help hint={field.hint} paragraphs={field.type === "paragraphs"} links={field.links !== false} />
        </label>
      );
      break;
    }
    case "list": {
      const text = (value as readonly string[]).join("\n");
      input = (
        <label className="adm-field">
          <Label text={field.label} edited={edited} />
          <textarea name={key} defaultValue={text} rows={rowsFor(text, 3, 16)} />
          <small>{field.hint ? `${field.hint} ` : ""}One item per line.</small>
        </label>
      );
      break;
    }
    case "image":
      input = (
        <div className="adm-field">
          <Label text={field.label} edited={edited} />
          <PhotoField
            name={key}
            label="Photo"
            value={value as ImageValue}
            original={field.default}
            hint={field.hint}
            decorative={field.decorative}
            shape={field.shape}
          />
        </div>
      );
      break;
    case "youtube": {
      const film = value as FilmValue;
      input = (
        <fieldset className="adm-content-items">
          <legend>
            <Label text={field.label} edited={edited} />
          </legend>
          <label className="adm-field">
            <span>YouTube link</span>
            <input type="text" name={key} defaultValue={watchLink(film.id)} maxLength={300} inputMode="url" />
            <Help hint={field.hint} />
          </label>
          <label className="adm-field">
            <span>Film title</span>
            <input type="text" name={`${key}_title`} defaultValue={film.title} maxLength={150} />
            <small>Read out to people who use a screen reader, to say what the play button plays.</small>
          </label>
          <a href={watchLink(film.id)} target="_blank" rel="noopener noreferrer" className="adm-small">
            Watch the film on YouTube
          </a>
        </fieldset>
      );
      break;
    }
    case "video": {
      const video = value as EditorVideo;
      input = (
        <div className="adm-field">
          <Label text={field.label} edited={edited} />
          <MediaField
            name={key}
            label="Video"
            accept="video/*"
            initial={{ url: video.src, type: "video", width: video.width, height: video.height }}
            original={{ url: field.default.preview, width: field.default.width, height: field.default.height, type: "video" }}
            purpose="video"
            maxMB={MAX_VIDEO_MB}
            hint={field.hint}
          />
        </div>
      );
      break;
    }
    case "items":
      input = <Items name={key} field={field} rows={value as readonly Record<string, string | ImageValue>[]} edited={edited} />;
      break;
  }
  return (
    <div className="adm-content-field">
      {input}
      {edited ? <Restore name={key} field={field} /> : null}
    </div>
  );
}
