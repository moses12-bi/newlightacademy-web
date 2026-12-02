/**
 * Builds the single-photo slots outside /programs and /our-teachers (the home
 * page's feature tabs, About, Paying School Fees, Pupil Handbook) from the
 * school's own photographs.
 *
 *   node scripts/process-slots.cjs            (ONLY=graduates limits a run)
 *
 * Each job cuts a window out of an original (fractions x, y, w, h) at the
 * shape the slot displays, then scales it down. Nothing is upscaled.
 *
 * Output goes to public/images/school/ as WebP.
 */
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const ARCHIVE = process.env.PHOTO_ARCHIVE || "C:/Users/moses/Downloads/school_theme/newlight-accademy_images";
/* The "new light" folder: the school's second batch of photographs. */
const NEW_LIGHT = process.env.NEW_LIGHT_SRC || "C:/Users/moses/Downloads/new light";
/* The third batch (November 2026): seven photographs of everyday school life,
   received as WhatsApp copies, so 1080px on the long edge. Fine for slots up to
   about 700 CSS px wide; anything larger needs the photographer's originals. */
const NEW_PICS = process.env.NEW_PICS_SRC || "C:/Users/moses/Downloads/newlight new pics";
const OUT = path.join(__dirname, "..", "public", "images", "school");

const JOBS = [
  /* /about, "Our graduates" (OurGraduates.tsx, 1000x650 = 20:13): the
     graduating class in red gowns and caps in front of the school, chosen by
     the school. The full frame, less a sliver of sky to reach 20:13. */
  {
    from: "PHOTOS-1-001/PHOTOS/KOLY3207.jpg",
    to: "graduates",
    crop: { x: 0, y: 0.025, w: 1, h: 0.975 },
    maxW: 1600,
  },
  /* /about, "Health and safety" (HealthAndSafety.tsx, 1000x800 = 5:4): a
     teacher helping a child in the nursery room. */
  {
    from: path.join(NEW_LIGHT, "KARISIMBI im(12).jpg.jpeg"),
    to: "nursery-classroom-help",
    crop: { x: 0.1683, y: 0, w: 0.8317, h: 1 },
    maxW: 1400,
  },
  /* /about, "Our community" (OurCommunity.tsx, 1000x650 = 20:13): the campus
     and its court. */
  {
    from: path.join(NEW_LIGHT, "KARISIMBI im(5).jpg.jpeg"),
    to: "campus-and-court",
    crop: { x: 0, y: 0, w: 1, h: 0.9769 },
    maxW: 1600,
  },
  /* /make-a-payment, intro (PaymentIntro.tsx, 1000x650 = 20:13): a lesson,
     trimmed of the orange door frame at the right. */
  {
    from: path.join(NEW_LIGHT, "KARISIMBI im(3).jpg.jpeg"),
    to: "classroom-lesson",
    crop: { x: 0, y: 0.07, w: 0.82, h: 0.8011 },
    maxW: 1600,
  },
  /* /make-a-payment, paying online (PaymentOnline.tsx, 800x800 = 1:1): pupils
     waving from the school bus. */
  {
    from: path.join(NEW_LIGHT, "KARISIMBI im(14).jpg.jpeg"),
    to: "pupils-on-the-bus",
    crop: { x: 0.1, y: 0, w: 0.6653, h: 1 },
    maxW: 1200,
  },
  /* /student-handbook, intro (HandbookIntro.tsx, 1000x550 = 20:11): a class
     lined up in front of the building with the map murals. */
  {
    from: path.join(NEW_LIGHT, "KARISIMBI im(6).jpg.jpeg"),
    to: "line-up-by-the-murals",
    crop: { x: 0, y: 0.1, w: 1, h: 0.8266 },
    maxW: 1800,
  },
  /* Home, the feature tabs (HomeExperience.tsx). The panel is a CSS box that
     the photo covers, centred — 806x500 on a desktop, 350x430 (portrait) on a
     phone — and the caption card covers its lower third (from 64-68% down), so
     the people have to sit in the upper part of what shows. The full width is
     always kept, because a phone shows only the middle of it — and any cut
     from the top makes the frame wider, which narrows that middle further.
     "A Caring Environment": a smiling teacher behind a boy on the swings. A
     fifth comes off the top (sky), which lifts her face to about 40% of the
     panel's height and keeps the top bar of the swings. */
  {
    from: path.join(NEW_PICS, "WhatsApp Image 2026-11-02 at 6.05.45 PM (2).jpeg"),
    to: "smiling-teacher-at-the-swings",
    crop: { x: 0, y: 0.2, w: 1, h: 0.8 },
    maxW: 1080,
  },
  /* "National Curriculum": a lesson at the laptops, two teachers helping. The
     whole frame: the class and both teachers already sit above the caption,
     and the phone's window (x 0.19-0.81) then keeps the whole head of the
     teacher bending in at the right; any cut from the top would clip it. */
  {
    from: path.join(NEW_PICS, "WhatsApp Image 2026-11-02 at 6.05.45 PM.jpeg"),
    to: "laptop-lesson-two-teachers",
    crop: { x: 0, y: 0, w: 1, h: 1 },
    maxW: 1080,
  },
  /* Home, the class cards ("Ages — we meet children where they are."), a
     1.3:1 box at every width. They run from the youngest children to the
     oldest pupils.
     Baby Class: a little girl in the green cardigan looking up from her
     colouring, crayon in hand — one of two photographs the school sent for
     the Baby Class (the other is the /programs card, process-programs.cjs).
     Cut to exactly 1.3:1 with her face central; the right tenth goes, so a
     classmate's half face at the edge does not. */
  {
    from: path.join(NEW_PICS, "baby class.jpeg"),
    to: "girl-with-a-green-crayon",
    crop: { x: 0, y: 0.25, w: 0.9, h: 0.535 },
    maxW: 1080,
  },
  /* Middle Class: the youngest children in the set, at a lesson with paper
     mouths in front of the word chart. The portrait frame is cut to exactly
     1.3:1 from the top left, keeping the teacher's face, the chart and the boy
     reaching out, and ending above the children lower in the frame rather
     than across their faces. */
  {
    from: path.join(NEW_PICS, "WhatsApp Image 2026-11-02 at 6.05.46 PM.jpeg"),
    to: "lesson-with-paper-mouths",
    crop: { x: 0, y: 0, w: 0.9478, h: 0.6204 },
    maxW: 1080,
  },
  /* Primary: older pupils with school bags queuing for the minibus. Cut to
     exactly 1.3:1 from the bus's front (x 64px) to x 1000px: the bus door, the
     adult at it and the queue up to the girl in red, ending just before the
     next boy's face rather than on a sliver of it. */
  {
    from: path.join(NEW_PICS, "WhatsApp Image 2026-11-02 at 6.05.46 PM (1).jpeg"),
    to: "pupils-queue-for-the-minibus",
    crop: { x: 0.0593, y: 0, w: 0.8667, h: 1 },
    maxW: 1080,
  },
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true, channel: "msedge" });
  const page = await browser.newPage();
  const only = process.env.ONLY ? process.env.ONLY.split(",") : null;

  for (const job of JOBS) {
    if (only && !only.includes(job.to)) continue;
    const file = path.resolve(ARCHIVE, job.from);
    if (!fs.existsSync(file)) {
      console.error(`  ! missing ${job.from}`);
      process.exitCode = 1;
      continue;
    }
    const mime = /\.png$/i.test(file) ? "image/png" : "image/jpeg";
    const b64 = fs.readFileSync(file).toString("base64");
    const result = await page.evaluate(
      ([data, type, crop, maxW]) =>
        new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            const sx = img.width * crop.x;
            const sy = img.height * crop.y;
            const sw = img.width * crop.w;
            const sh = img.height * crop.h;
            const scale = Math.min(1, maxW / sw);
            const c = document.createElement("canvas");
            c.width = Math.round(sw * scale);
            c.height = Math.round(sh * scale);
            const ctx = c.getContext("2d");
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = "high";
            ctx.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
            resolve({ data: c.toDataURL("image/webp", 0.86).split(",")[1], w: c.width, h: c.height });
          };
          img.onerror = () => reject(new Error("decode failed"));
          img.src = `data:${type};base64,${data}`;
        }),
      [b64, mime, job.crop, job.maxW]
    );
    const dest = path.join(OUT, `${job.to}.webp`);
    fs.writeFileSync(dest, Buffer.from(result.data, "base64"));
    console.log(`  ${job.to.padEnd(18)} ${result.w}x${result.h}  ${(fs.statSync(dest).size / 1024).toFixed(0)}KB  <- ${job.from}`);
  }
  await browser.close();
})();
