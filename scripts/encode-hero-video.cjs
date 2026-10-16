/**
 * Makes the home page's background video (src/components/sections/HomeHeroVideo.tsx)
 * from the school's film.
 *
 *   Git Bash:   FFMPEG=C:/path/to/ffmpeg.exe node scripts/encode-hero-video.cjs C:/path/to/newlight-academy.mp4
 *   PowerShell: $env:FFMPEG = "C:\path\to\ffmpeg.exe"; node scripts/encode-hero-video.cjs C:\path\to\newlight-academy.mp4
 *
 * Needs an ffmpeg with libx264 and libaom (the `ffmpeg-static` npm package has both;
 * without FFMPEG, `ffmpeg` on the PATH is used). Takes about an hour on a four-core
 * laptop, most of it on the AV1 files. Writes:
 *
 *   public/videos/home-hero-wide[-av1].<hash>.mp4    the whole frame
 *   public/videos/home-hero-square[-av1].<hash>.mp4  a square from the middle, for phones held upright
 *   src/components/sections/hero-video.json          each file's address and type, read by the component
 *   src/components/sections/hero-video-poster.jpg    the first frame, shown until the video plays
 *
 * Each video's name carries a hash of its content, so browsers keep it for a year
 * (next.config.ts) and a new encode never meets an old copy in a cache; the files
 * it replaces are deleted. Browsers that can play AV1 take those files, about half
 * the size; the H.264 ones are for the rest (older iPhones and Macs).
 *
 * What it leaves out of newlight-academy.mp4 (1920x1080, 1:19.8, made in Clipchamp):
 * - the black bars: the picture is 1920x756, 164px down;
 * - the bottom 56px of the picture, where a red box cut in half by the bar shows from 0:54 to 1:11;
 * - the first 1.2s, a title card ("…Follow us on IG…") that behind the headline is a jumble of letters;
 * - in the opening shot, up to the cut at frame 262 (8.73s), the top 74px, where the bar
 *   cuts the "in the morning" caption in half (the tail of its "g" reaches row 71). That
 *   shot is zoomed in 12% rather than cropped, so every shot keeps the same shape.
 * Its sound track is silent, so the files have none.
 */
const { spawnSync } = require("node:child_process");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const sharp = require("sharp");

const root = path.join(__dirname, "..");
const videos = path.join(root, "public", "videos");
const sections = path.join(root, "src", "components", "sections");
const MANIFEST = path.join(sections, "hero-video.json");
const POSTER = path.join(sections, "hero-video-poster.jpg");

/* The picture as the site shows it: 1920x700 at 30fps, title card gone, opening shot
   zoomed past the cut caption, then a light denoise (the film is grainy, and grain
   is what costs the most to encode). */
const PICTURE = [
  "[0:v]split=2[opening][rest]",
  /* setsar=1: 1718x626 is a hair off the 1920x700 shape, and concat needs both parts to match exactly. */
  "[opening]trim=start_frame=36:end_frame=262,setpts=PTS-STARTPTS,crop=1718:626:101:238,scale=1920:700:flags=lanczos,setsar=1[a]",
  "[rest]trim=start_frame=262,setpts=PTS-STARTPTS,crop=1920:700:0:164,setsar=1[b]",
  "[a][b]concat=n=2:v=1:a=0,hqdn3d=3:2:6:4.5",
].join(";");

/* Bitrates in kbit/s. The film is soft already, so on a 1920px screen 1280px wide
   looked the same as 1600px in side-by-side frames, at two-thirds of the size. */
const OUTPUTS = [
  { key: "wide", name: "home-hero-wide", shape: "scale=1280:466:flags=lanczos", h264: 1000, av1: 550 },
  { key: "square", name: "home-hero-square", shape: "crop=700:700:610:0,scale=600:600:flags=lanczos", h264: 550, av1: 300 },
];
const CODECS = ["h264", "av1"];

/* ONLY=home-hero-square,poster and CODECS=h264 run part of the job; the parts can
   run side by side. */
const parts = [...OUTPUTS.map((output) => output.name), "poster"];
const only = process.env.ONLY ? process.env.ONLY.split(",") : null;
const codecs = process.env.CODECS ? process.env.CODECS.split(",") : CODECS;
const unknown = [...(only ?? []).filter((part) => !parts.includes(part)), ...codecs.filter((codec) => !CODECS.includes(codec))];
if (unknown.length) {
  console.error(`Unknown ONLY or CODECS value: ${unknown.join(", ")}. ONLY takes ${parts.join(", ")}; CODECS takes ${CODECS.join(", ")}.`);
  process.exit(1);
}
const wanted = (part) => !only || only.includes(part);

const source = process.argv[2];
if (!source || !fs.existsSync(source)) {
  console.error("Usage: FFMPEG=path/to/ffmpeg node scripts/encode-hero-video.cjs path/to/newlight-academy.mp4");
  process.exit(1);
}
const ffmpeg = process.env.FFMPEG || "ffmpeg";
fs.mkdirSync(videos, { recursive: true });

/* BT.709, the usual tag for HD video. Chrome, Edge and Firefox draw it with the same
   curve as the sRGB poster; Safari on a Mac draws it a little lighter. */
const COLOUR = ["-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709"];

function check(result) {
  if (result.error) throw new Error(`could not start ${ffmpeg}: ${result.error.message} (set FFMPEG to ffmpeg's path)`);
  if (result.status !== 0) throw new Error(`ffmpeg exited with code ${result.status}`);
}

function run(args) {
  check(spawnSync(ffmpeg, ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" }));
}

/* The codecs string a <source type> needs for an AV1 file, read from its av1C box. */
function av1Codecs(file) {
  const bytes = fs.readFileSync(file);
  const at = bytes.indexOf("av1C");
  if (at < 0) throw new Error(`${file} has no av1C box`);
  const profile = bytes[at + 5] >> 5;
  const level = bytes[at + 5] & 0x1f;
  const tier = bytes[at + 6] >> 7 ? "H" : "M";
  const depth = bytes[at + 6] & 0x40 ? (profile === 2 && bytes[at + 6] & 0x20 ? 12 : 10) : 8;
  return `av01.${profile}.${String(level).padStart(2, "0")}${tier}.${String(depth).padStart(2, "0")}`;
}

/* Moves a finished file into public/videos under a name carrying its content's
   hash, deletes the copies it replaces, and records it in the manifest. */
function publish(temp, output, codec, base) {
  const name = `${base}.${crypto.createHash("sha256").update(fs.readFileSync(temp)).digest("hex").slice(0, 8)}.mp4`;
  const replaced = new RegExp(`^${base}(\\.[0-9a-f]{8})?\\.mp4$`);
  for (const old of fs.readdirSync(videos).filter((file) => replaced.test(file) && file !== name)) {
    fs.rmSync(path.join(videos, old));
  }
  const file = path.join(videos, name);
  fs.copyFileSync(temp, file);
  fs.rmSync(temp);
  const type = codec === "av1" ? `video/mp4; codecs="${av1Codecs(file)}"` : "video/mp4";
  /* Read just before writing, so parts running side by side keep each other's entries. */
  const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : {};
  manifest[output.key] = { ...manifest[output.key], [codec]: { src: `/videos/${name}`, type } };
  fs.writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  return file;
}

/* Two passes at a set bitrate, so each file comes out the size it was planned at.
   Everything is written to the temp folder first: a stopped run leaves nothing
   half-made in public/, and the published file is replaced only by a whole one. */
function encode(output, codec) {
  const base = `${output.name}${codec === "av1" ? "-av1" : ""}`;
  const temp = path.join(os.tmpdir(), `${base}.mp4`);
  const log = path.join(os.tmpdir(), `${base}-pass`);
  const kbps = output[codec];
  const settings =
    codec === "av1"
      ? ["-c:v", "libaom-av1", "-cpu-used", "6", "-row-mt", "1", "-tiles", "2x1", "-b:v", `${kbps}k`]
      : ["-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-b:v", `${kbps}k`, "-maxrate", `${kbps * 2}k`, "-bufsize", `${kbps * 4}k`];
  const common = ["-i", source, "-an", "-filter_complex", `${PICTURE},${output.shape}`, ...settings, "-pix_fmt", "yuv420p", "-passlogfile", log];
  try {
    run([...common, "-pass", "1", "-f", "null", "-"]);
    run([...common, "-pass", "2", ...COLOUR, "-movflags", "+faststart", "-f", "mp4", temp]);
  } finally {
    for (const leftover of fs.readdirSync(os.tmpdir()).filter((name) => name.startsWith(path.basename(log)))) {
      fs.rmSync(path.join(os.tmpdir(), leftover));
    }
  }
  return publish(temp, output, codec, base);
}

for (const output of OUTPUTS.filter((entry) => wanted(entry.name))) {
  for (const codec of codecs) {
    const started = Date.now();
    const file = encode(output, codec);
    const size = (fs.statSync(file).size / 1024 / 1024).toFixed(1);
    console.log(`${path.relative(root, file)}  ${size} MB  ${Math.round((Date.now() - started) / 1000)}s`);
  }
}

/* The poster is the picture's first frame, converted to RGB with the BT.709 matrix
   browsers use for the video. The component imports it, so its address changes
   with its content too. */
if (wanted("poster")) {
  const frame = spawnSync(
    ffmpeg,
    ["-hide_banner", "-loglevel", "error", "-i", source, "-filter_complex", `${PICTURE},scale=in_color_matrix=bt709:in_range=tv,format=rgb24`, "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"],
    { maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "inherit"] },
  );
  check(frame);
  sharp(frame.stdout)
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(POSTER)
    .then((info) => console.log(`${path.relative(root, POSTER)}  ${info.width}x${info.height}  ${Math.round(info.size / 1024)} KB`));
}
