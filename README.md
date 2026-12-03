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
| `src/lib/navigation.ts` | Header and footer menus: where each link goes, in order. The words on the links are edited in the portal (Website pages → Header, menu and footer; the originals are in `src/content/pages/site.ts`). Add or remove a link in both files together. |
| `src/content/pages/` | **The words and photos of each public page** as the site was built: the defaults behind the portal's Website pages (see *Website pages* below). |
| `src/app/globals.css` | Design tokens in `@theme static`. Change colours here, not in components. |
| `brand/` | Source artwork: crest, badge variants, tab icon, fox. The asset scripts read from here. |
| `scripts/make-brand-assets.cjs` | Regenerates the header logo and the favicon/apple-icon from `brand/`. |
| `scripts/encode-hero-video.cjs` | Makes the home page's background video from the school's film: wide and phone versions in H.264 and AV1 (`public/videos/`, names carry a content hash and are cached for a year), the list the component reads (`src/components/sections/hero-video.json`) and the still shown before it plays. Needs ffmpeg; the comment at the top says what it trims and why. |
| `scripts/make-fox.cjs` | Regenerates the fox mascot. **Keeps the intrinsic box at 157×145** — several slots size it with `w-auto`, which resolves against intrinsic size, so any other dimensions resize the mascot site-wide. |

## Staff portal (`/admin`)

An internal portal for the school office, served by the same app at `newlight-academy.rw/admin`:

| Section | What it does |
|---|---|
| **Website pages** | The words, photos and videos of every public page, and the header, menu and footer: headings, paragraphs, lists, buttons, questions and answers, photos and their descriptions, the home page's background video and the school film (a YouTube link), and the title and description search engines show. Each section saves on its own and shows on the site at once; "Restore original" puts back the wording or photo the site was built with. See *Website pages* below. |
| **Blog** | Write, schedule (future date) and publish posts with a cover photo and full article. `/blog` reads them live. "Save & share" hands the post to the social composer. |
| **Applications** | Student applications from `/how-to-apply` (child, class, parent, documents) and job applications from `/careers`, each moved through stages (e.g. New → Visit or assessment → Offered a place → Enrolled). Open/close online admissions and set the intake. |
| **Careers** | Publish vacancies with type of work, category, class, closing date, responsibilities and requirements. Each gets a page at `/careers/<slug>` with an application form that takes a CV. "Save & share" posts it to social media. |
| **Gallery** | `/gallery` follows the school's Cloudinary library: every photo there shows, newest uploads first, except photos tagged `nla-hide`, the site's own files (samples, crests, placeholders, and the portal's upload folder, apart from photos added on the old Gallery page) and second copies of the same file. Visitors see forty at a time, with "Show more photos"; if Cloudinary cannot be read, the page keeps the last listing it had and never brings back a hidden photo. Here staff upload photos (into `new-light-academy/gallery`), hide or show any photo, and write its description and label (stored on the photo in Cloudinary). Photos added in the Cloudinary console appear within five minutes. |
| **Staff** | Teacher cards on `/our-teachers`: portrait (cropped to 4:5 around the face), name, role, order, and the Head Teacher shown first. |
| **School details** | Phone, email, address, directions and the Facebook / Instagram / YouTube / TikTok links used in the header, footer and contact sections. |
| **Social media** | One composer for Facebook Page, Instagram, YouTube and TikTok — publish now or schedule (Kigali time). Per-network result, error and link; retry failed networks. |
| **Reviews** | Parents submit at `/reviews`; nothing shows until staff publish it. Staff can also add reviews received elsewhere. |
| **Inbox** | Every website form (tour, application, payment question, visit, newsletter, review) is stored here and emailed to the office. Reply by email from the message. |
| **Email** | Send email from the school address; log of everything sent, with failures. |
| **Users** | Administrators only. Add staff with an emailed invitation (a link to choose a password, valid 7 days) or a temporary password; change name, email and role; send a password reset link; remove an account. |
| **Settings** | Administrators only. SMTP, Cloudinary and social app credentials (secrets encrypted at rest), test email. |
| **My account** | Everyone: their name, email and role, changing their own password, and the browsers they are signed in on (sign out the others). |

There are two access levels. **Administrators** can do everything; **Editors** can do everything except Users,
Settings and connecting social media accounts. The first account (`ADMIN_EMAIL`) and every account created before
roles existed are Administrators, and the portal will not remove or demote its last Administrator.

### First deploy

1. Add to the server's `.env`: `SESSION_SECRET` (`openssl rand -hex 32`), `ADMIN_EMAIL`, `ADMIN_PASSWORD` (10+ chars), `SITE_URL`.
2. **Mount a volume at `/app/data`** in the compose file, e.g. `volumes: ["./data:/app/data"]` on the `app` service.
   Without it, posts, the inbox and connected accounts are wiped on every deploy.
3. Sign in at `/admin`, then fill in Settings → Integrations and connect accounts under Social media → Accounts.

### Connecting the networks

- **Email** — the school's mail is on Hostinger: `smtp.hostinger.com`, port 465, the full email address as the user
  and the mailbox's password; leave "Send as" empty or set it to that same address (Hostinger refuses any other).
  (Gmail would be `smtp.gmail.com`, port 465, with a Google App Password.) Send from a mailbox only Administrators
  can open: see *Forgotten passwords* below.
- **Facebook & Instagram** — a Meta app (Business type) with Facebook Login; register the redirect URI shown on the Accounts page,
  then "Connect". The Instagram account must be a Business/Creator account linked to the Page. Publishing to Pages you
  don't admin, or for other users, needs Meta App Review.
- **YouTube** — Google Cloud OAuth client (Web), YouTube Data API v3 enabled. Only videos can be posted (no API for
  community posts). Unverified apps' uploads may be locked to private until Google's audit.
- **TikTok** — app with Login Kit + Content Posting API. Posts are private (`SELF_ONLY`) until TikTok audits the app.
  Photo posts need `newlight-academy.rw` verified as a URL prefix in the TikTok portal (photos are served from
  `/social-media/…` for that reason); videos don't.
- **Uploads** go browser → Cloudinary directly, so large videos never pass through this server.

### Signing in

- **Two-step sign-in.** After the right password, a 6-digit code is emailed to the account's own address; the
  session starts only once it is typed in (`/admin/login/code`). A code works once, for 10 minutes, with 5 tries;
  a new one can be asked for once a minute (5 per sign-in, 10 an hour per account), and the earlier one stops
  working. Wrong codes count towards the same per-IP brake as wrong passwords. The code is never in the email's
  subject or in the Email log. It applies to everyone, Administrators and Editors.
- It is on whenever outgoing email is set up (without email nobody could get a code, and the first Administrator
  could not set email up). **If the mailbox is down and nobody can sign in**, set `TWO_STEP_SIGN_IN=off` in the
  server's `.env` and restart: passwords alone then work, and the dashboard warns Administrators until it is
  removed again.
- **Inactivity.** A session ends after 30 minutes without activity. The server enforces it (each session keeps
  when it was last used); the open portal also follows it: a "Still there?" warning two minutes before, then it
  signs out and the sign-in page says why. Typing, clicking and scrolling count as activity — the page checks in
  with the server at most once a minute (`/api/admin/session`) — so writing a long post does not sign anyone out.
  Several open portal tabs count as one. Sessions also end 14 days after signing in, whatever happens.
- **My account** shows how many browsers the account is signed in on and can sign out all the others (for a lost
  phone, say).

### Forgotten passwords

The sign-in page links to **Forgot your password?** (`/admin/forgot-password`). A member of staff enters the
email they sign in with and is sent a one-time link, valid for an hour, to choose a new password; saving it
signs that account out everywhere and cancels any other link. The page gives the same answer whether or not an
account has that email, and requests are rate-limited: three per address an hour, five per IP in 15 minutes. An
account whose invitation is still valid is sent nothing, so this page cannot be used to cancel an invitation; the
invitee uses the invitation or asks an Administrator to resend it.

- It needs outgoing email (Settings → Email). Until that is set up, the page says so instead of showing the form;
  an Administrator can remove the account and add it again with a temporary password (Users).
- The link is built from `SITE_URL` (Settings → Website, or the server's `.env`), never from the request.
- The Email log keeps reset and invitation emails with the link left out, so no one else can read it there.
  But reset links (an hour) and invitations (7 days) come back to the mailbox the portal sends from: in replies,
  in notices of emails that could not be delivered, and in Sent wherever the mailbox keeps a copy (Gmail does;
  Hostinger, where the school's mail is, usually does not). Anyone who reads that mailbox can also ask this page
  for a reset link for any address, so they could sign in as any account, Administrators included. **Send from a
  mailbox only Administrators can open**, and keep "Deliver website enquiries to" (Settings → Email) on the
  office's address: enquiries go there, and so do replies to email sent from the Email and Inbox pages. The
  emails themselves ask people not to reply to or forward them.

Public pages are prerendered and refreshed every five minutes, and immediately when staff change a page, the
gallery, staff or school details — so those edits reach the site without a redeploy. The school's name and motto
are still edited in code (`src/lib/site.ts`).

CVs and admission documents are stored privately in `DATA_DIR/uploads` (PDF, Word, JPG or PNG, checked by content,
5 MB each) and can only be downloaded by signed-in staff. They are personal data: delete an application from its
Inbox page once it is no longer needed, and its files go with it.

Scheduled social posts are published by a one-minute timer inside the server process (`src/instrumentation.ts`).

### Website pages

Each public page's words and photos are defined in `src/content/pages/<page>.ts` (`index.ts` lists them in the
order the portal shows them; `site.ts` is the header, menu and footer). A definition names the page's sections and
fields, and each field's **default — the wording the site was built with**. Field types are in
`src/lib/content/schema.ts`; the components read the values with `pageContent()` (`src/lib/server/page-content.ts`)
and render them with `inline()` / `<Paragraphs>` and `imageProps()` (`src/components/content/`).

- Staff edits are stored per page in the `content` table (`page:<page id>`), keyed `"<section>.<field>"`, and
  only for fields that differ from the default. Everything else follows the code: changing a default changes the
  page unless staff have changed that field. At build time the pages render the defaults; the edits come back on
  the first request after a deploy.
- A photo that is still the original is stored by reference — which file it was, and its description — never by
  its path. So swapping a default photo in the code reaches every page, and a description written for the old
  file is dropped with it. Only uploads are stored by their address.
- **Section ids and field keys are stable names.** Renaming one leaves the stored edit behind (it is ignored and
  the default shows). A stored value that no longer fits its field is ignored the same way; an entry list that
  gains a part fills it in from the original entry.
- Text is never HTML. Line breaks are kept where the field allows them, an empty line starts a paragraph, and
  `[words](/page)` makes a link (also `https://`, `mailto:` and `tel:`; anything else stays plain text) — except
  in fields marked `links: false`, which are shown inside a link or a button, on the front of a flip card, or in
  search results: there the editor refuses links. `{school}` and `{motto}` show the school's name and motto from
  `src/lib/site.ts`.
- Photos must be uploads to the school's Cloudinary account, exactly as Cloudinary returned them, in JPG, PNG,
  WebP or AVIF. A replacement keeps the size and shape of the photo it replaces, cropped around the point staff
  pick; a new photo needs a description unless its field is `decorative`. `shape` sets the crop preview where the
  page shows a photo in another shape than its file (the film covers, 16:9).
- Each section saves on its own, without reloading the editor, so unsaved changes elsewhere on the page stay. A
  save made from a page opened before someone else saved the same section is refused rather than undoing their
  change.
- Videos: the home page's background video is a `video` field — the site's own film (`public/videos`, made by
  `scripts/encode-hero-video.cjs`) until staff upload another, which Cloudinary then serves as a wide and a square
  cut, VP9 or H.264, without sound, with a still of its first frame (`src/components/content/video.ts`); the
  editor asks for every version right after the save. The school film that plays on Home, About and Programs is a
  `youtube` field on each of those pages: a YouTube link and the title screen readers announce.
- Not editable here: form labels and messages, link destinations, decorative illustrations and icons, and
  anything another portal section manages (blog posts, vacancies, the gallery, teacher cards, reviews, school
  details).
- To make a new page editable: write its definition, render it from `pageContent()`, and add it to `index.ts`.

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
- **The Founder's name.** Her photograph and title are published; her name is not. Staff can add it themselves
  (Website pages → Our Teachers → Our Founder).
- **The Head Teacher.** Confirmed to be a separate person from the Founder; `HEAD_TEACHER` is `null` until a
  name and photograph arrive, at which point the card renders first in the grid.
- **Programme detail.** Whether `/programs` should say more about each class, or about character and values,
  creativity and sport, than the one-line class cards do. Only with copy the school confirms.
