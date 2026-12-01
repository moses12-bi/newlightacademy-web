# New Light Academy

The website for **New Light Academy** — a private nursery and primary day school in Kinyinya sector, Gasabo
district, Kigali, Rwanda. NESA school code **121031**, accredited for pre-primary and primary.

Built on a Next.js port of the VamTam *Skole* theme. The theme's visual design is treated as approved and frozen;
this repository carries New Light Academy's identity, colours and content on top of it.

## Running it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
npm run start        # serve the build
```

## Checks

```bash
npm run typecheck    # tsc --noEmit
npm run lint         # eslint
npm run verify       # browser checks across the public pages (needs the site running)
```

`npm run verify` drives Playwright against the system Edge (`channel: "msedge"` — no browser is bundled) and
writes screenshots to `artifacts/`, which is git-ignored. Point it at another port with `BASE_URL`, and narrow a
run with `ONLY=/faq,/gallery`.

Two helper scripts check for regressions:

```bash
node scripts/final-search.cjs                          # scans src/ for demo/foreign text
node scripts/compare-shots.cjs artifacts/a artifacts/b # per-page geometry diff
```

`final-search.cjs` should report zero in-code hits. One comment in `CareersIcons.tsx` still names the theme as
provenance for an icon set, which is a code comment rather than anything a visitor sees.

## Where things live

| | |
|---|---|
| `src/lib/site.ts` | **School identity.** Name, tagline, motto, coordinates — and the *defaults* for contacts, address and social accounts, which staff override in the portal (School details). |
| `src/lib/server/` | Portal back end: SQLite (`node:sqlite`), auth, settings, mail, social connectors. |
| `src/app/admin/` | Portal pages and Server Actions (`actions.ts`). Public site pages are in `src/app/(site)/`. |
| `src/lib/navigation.ts` | Header and footer menus. Labels may change; `href`s may not. |
| `src/app/globals.css` | Design tokens in `@theme static`. Change colours here, not in components. |
| `brand/` | Source artwork: crest, badge variants, tab icon, fox. The asset scripts read from here. |
| `scripts/make-brand-assets.cjs` | Regenerates the header logo and the favicon/apple-icon from `brand/`. |
| `scripts/encode-hero-video.cjs` | Makes the home page's background video from the school's film: wide and phone versions in H.264 and AV1 (`public/videos/`, names carry a content hash and are cached for a year), the list the component reads (`src/components/sections/hero-video.json`) and the still shown before it plays. Needs ffmpeg; the comment at the top says what it trims and why. |
| `scripts/make-fox.cjs` | Regenerates the fox mascot. **Keeps the intrinsic box at 157×145** — several slots size it with `w-auto`, which resolves against intrinsic size, so any other dimensions resize the mascot site-wide. |

## Staff portal (`/admin`)

An internal portal for the school office, served by the same app at `newlight-academy.rw/admin`:

| Section | What it does |
|---|---|
| **Blog** | Write, schedule (future date) and publish posts with a cover photo and full article. `/blog` reads them live. "Save & share" hands the post to the social composer. |
| **Applications** | Student applications from `/how-to-apply` (child, class, parent, documents) and job applications from `/careers`, each moved through stages (e.g. New → Visit or assessment → Offered a place → Enrolled). Open/close online admissions and set the intake. |
| **Careers** | Publish vacancies with type of work, category, class, closing date, responsibilities and requirements. Each gets a page at `/careers/<slug>` with an application form that takes a CV. "Save & share" posts it to social media. |
| **Announcements** | Notices for parents on `/announcements` and the Parents page, with audience, optional publish time and expiry, and pinning. *Urgent* ones also show as a banner on every page, which visitors can close. |
| **Calendar** | The school's own events (meetings, sports day, graduation…) on `/school-calendar` above the national term dates, and on the Parents page. Parents subscribe once at `/school-calendar.ics` and their phone calendar stays up to date. |
| **Gallery** | `/gallery` follows the school's Cloudinary library: every photo there shows, newest uploads first, except photos tagged `nla-hide`, the site's own files (samples, crests, placeholders, and the portal's upload folder, apart from photos added on the old Gallery page) and second copies of the same file. Visitors see forty at a time, with "Show more photos"; if Cloudinary cannot be read, the page keeps the last listing it had and never brings back a hidden photo. Here staff upload photos (into `new-light-academy/gallery`), hide or show any photo, and write its description and label (stored on the photo in Cloudinary). Photos added in the Cloudinary console appear within five minutes. |
| **Staff** | Teacher cards on `/our-teachers`: portrait (cropped to 4:5 around the face), name, role, order, and the Head Teacher shown first. |
| **School details** | Phone, email, address, directions and the Facebook / Instagram / YouTube / TikTok links used in the header, footer and contact sections. |
| **Social media** | One composer for Facebook Page, Instagram, YouTube and TikTok — publish now or schedule (Kigali time). Per-network result, error and link; retry failed networks. |
| **Reviews** | Parents submit at `/reviews`; nothing shows until staff publish it. Staff can also add reviews received elsewhere. |
| **Inbox** | Every website form (tour, application, payment question, visit, newsletter, review) is stored here and emailed to the office. Reply by email from the message. |
| **Email** | Send email from the school address; log of everything sent, with failures. |
| **Settings** | SMTP, Cloudinary and social app credentials (secrets encrypted at rest), test email, staff accounts, password change. |

### Staff accounts

- **Roles.** *Administrators* can do everything, including Staff accounts and Settings (email, Cloudinary, social
  app keys). *Staff* can use every content screen — blog, social media, applications, careers, gallery, staff cards,
  school details, reviews, inbox and email. There is always at least one active administrator; the portal refuses
  to remove, deactivate or demote the last one.
- **Inviting.** Staff accounts → *Invite someone*. The person gets an email with a link to choose their own
  password (one use, 7 days). Without email set up, the administrator is shown the link to pass on.
- **Forgotten passwords.** *Forgot your password?* on the sign-in page emails a reset link (one use, 1 hour). The
  answer is the same whether or not the address has an account. An administrator can also send someone a reset
  link from Staff accounts. Setting a new password signs that person out everywhere.
- **Leaving staff.** *Deactivate* signs the person out at once and blocks sign-in, keeping their name on past
  work; *Remove* deletes the account.
- **My account** (click your name in the sidebar): change name, email (needs the password), password, and sign out
  of other devices.

The first administrator still comes from `ADMIN_EMAIL` / `ADMIN_PASSWORD` on first start; everyone else is
invited. Invitations and reset emails need email set up (Settings → Integrations → Email).

### First deploy

1. Add to the server's `.env`: `SESSION_SECRET` (`openssl rand -hex 32`), `ADMIN_EMAIL`, `ADMIN_PASSWORD` (10+ chars), `SITE_URL`.
2. **Mount a volume at `/app/data`** in the compose file, e.g. `volumes: ["./data:/app/data"]` on the `app` service.
   Without it, posts, the inbox and connected accounts are wiped on every deploy.
3. Sign in at `/admin`, then fill in Settings → Integrations and connect accounts under Social media → Accounts.

### Connecting the networks

- **Email** — Gmail: `smtp.gmail.com`, port 465, a Google App Password (needs 2-step verification on the account).
- **Facebook & Instagram** — a Meta app (Business type) with Facebook Login; register the redirect URI shown on the Accounts page,
  then "Connect". The Instagram account must be a Business/Creator account linked to the Page. Publishing to Pages you
  don't admin, or for other users, needs Meta App Review.
- **YouTube** — Google Cloud OAuth client (Web), YouTube Data API v3 enabled. Only videos can be posted (no API for
  community posts). Unverified apps' uploads may be locked to private until Google's audit.
- **TikTok** — app with Login Kit + Content Posting API. Posts are private (`SELF_ONLY`) until TikTok audits the app.
  Photo posts need `newlight-academy.rw` verified as a URL prefix in the TikTok portal (photos are served from
  `/social-media/…` for that reason); videos don't.
- **Uploads** go browser → Cloudinary directly, so large videos never pass through this server.

Public pages are prerendered and refreshed every five minutes, and immediately when staff change the gallery,
staff or school details — so those edits reach the site without a redeploy. The school name, motto and page
text are still edited in code (`src/lib/site.ts` and the page components).

CVs and admission documents are stored privately in `DATA_DIR/uploads` (PDF, Word, JPG or PNG, checked by content,
5 MB each) and can only be downloaded by signed-in staff. They are personal data: delete an application from its
Inbox page once it is no longer needed, and its files go with it.

Scheduled social posts are published by a one-minute timer inside the server process (`src/instrumentation.ts`).

## Colour

The approved palette is ten colours; the theme needs about thirty slots (a seven-colour nav rainbow, eight card
accents, four tint pairs). The surplus is filled with tints and shades **derived from the brand green and gold**,
each marked `derived` in `globals.css`. No new hues.

Gold `#FCC501` is a decorative fill only. It fails WCAG AA as text — 1.60:1 on white — so tokens that render as
text use darkened gold at 4.6–5.7:1. Do not assign `--color-brand-gold` to text.

## Content rules

The school has supplied its address, phone, email and the fact that it follows the Rwanda national calendar.
Much else is still outstanding, and several pages are deliberately empty-and-guarded rather than filled with
invented copy: the teaching team, the blog, tuition prices, payment details and the daily schedule all render
nothing until real data is added, and the markup is preserved so it comes back automatically.

**Never fill a gap with plausible-sounding detail.** The site must not state a founding year, a founder or any
person's name, pupil or staff numbers, class sizes, fees, exam results, facilities, transport, meals, uniform,
bell times or testimonials until the school provides them.

Still assumed and awaiting confirmation:

- The class names **Baby Class / Middle Class / Top Class** and the age bands 3–4, 4–5, 5–6, which follow the
  Rwandan convention rather than anything the school has stated. They appear right across the site (class cards,
  FAQs, admissions, tuition, the admissions form's class options in `src/lib/server/admissions.ts`, page
  descriptions). Find every one with `grep -rnE "Baby Class|Middle Class|Top Class|3–4|4–5|5–6" src`.

The classes are summarised by the four class cards on the one `/programs` page. The theme's page-per-class
addresses (`/infants`, `/toddlers`, `/preschool`, `/kindergarten`, `/flex-care`, `/art-program`) permanently
redirect there, to the matching class card where there is one (`next.config.ts`). Their longer copy — a lead per
class, the "Care for every child" and "How we teach" lists, and the Character & Values and Creativity & Sport
pages — was placeholder text written for the theme, not supplied by the school, and was not carried over.

Still to come from the school:

- **Staff names.** The six teacher portraits and the Head Teacher slot in `TeachersTeam.tsx` carry no names,
  because the photographs arrived without any indication of who is in them. `name` and `role` already render —
  fill them in and nothing else changes.
- **The Founder's name.** Her photograph and title are published; her name is not.
- **The Head Teacher.** Confirmed to be a separate person from the Founder; `HEAD_TEACHER` is `null` until a
  name and photograph arrive, at which point the card renders first in the grid.
- **Programme detail.** Whether `/programs` should say more about each class, or about character and values,
  creativity and sport, than the one-line class cards do. Only with copy the school confirms.
