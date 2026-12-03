"use server";

/**
 * Every write the staff portal makes. Each action re-checks the session with
 * `requireUser()`, or `requireAdmin()` for what only Administrators may do —
 * Server Actions are public HTTP endpoints, and neither the layout's check nor
 * a hidden link protects them.
 */
import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";

import { kigaliLocalToIso } from "@/lib/admin/format";
import {
  createInvitation,
  createPasswordReset,
  createUser,
  deleteUser,
  getUser,
  invitationPending,
  INVITE_LINK_DAYS,
  isLastAdmin,
  isRole,
  LAST_ADMIN_ERROR,
  rateLimited,
  requireAdmin,
  requireUser,
  RESET_LINK_MINUTES,
  resetPassword,
  ROLE_LABELS,
  setPassword,
  cancelSignInCode,
  checkPassword,
  CODE_MINUTES,
  resendSignInCode,
  signOut,
  signOutOtherBrowsers,
  startSession,
  startSignInCode,
  twoStepSignIn,
  updateUser,
  verifySignInCode,
  type Role,
  type User,
} from "@/lib/server/auth";
import { verifyPassword } from "@/lib/server/crypto";
import { db, logActivity } from "@/lib/server/db";
import { mailConfigured, officeRecipients, sendMail, verifyMail } from "@/lib/server/mail";
import { deleteAttachmentFiles } from "@/lib/server/files";
import { deleteJob, JOB_CATEGORIES, JOB_TYPES, saveJob, type JobInput } from "@/lib/server/jobs";
import { JOB_STAGES, saveAdmissionsSettings, STUDENT_STAGES } from "@/lib/server/admissions";
import { deleteMessage, getMessage, setMessageStage, setMessageStatus, type MessageStatus } from "@/lib/server/messages";
import { createPost, deletePost, updatePost, type PostInput } from "@/lib/server/posts";
import { createReview, deleteReview, setReviewStatus, type ReviewStatus } from "@/lib/server/reviews";
import { LIBRARY_CACHE_TAG, setDescription, setTag } from "@/lib/server/cloudinary-library";
import { copiesOf, galleryLibrary, HIDE_TAG, markHidden, photoKey } from "@/lib/server/gallery";
import { cloudinaryCloud, withTransform } from "@/lib/server/media";
import { SETTINGS, setSetting, siteUrl } from "@/lib/server/settings";
import { saveSiteDetails, SOCIAL_NETWORKS } from "@/lib/server/site-details";
import { addStaff, moveStaff, removeStaff, updateStaff, type StaffInput } from "@/lib/server/staff";
import { isEmailAddress, safeNext } from "@/lib/server/validate";
import { site } from "@/lib/site";
import {
  cancelSocialPost,
  PLATFORMS,
  queueSocialPost,
  retrySocialPost,
  runDueSocialPosts,
  validateSocialPost,
  type MediaType,
  type Platform,
  type SocialJob,
} from "@/lib/server/social";

function str(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function withFlash(path: string, kind: "ok" | "error", message: string): string {
  const url = new URL(path, "http://portal.local");
  url.searchParams.set(kind, message);
  /* Keep the #anchor, so the page opens on the item that was just changed. */
  return `${url.pathname}${url.search}${url.hash}`;
}

/* ---------------------------------------------------------------- auth -- */

export async function loginAction(_prev: string | null, form: FormData): Promise<string | null> {
  const email = str(form, "email");
  const password = typeof form.get("password") === "string" ? (form.get("password") as string) : "";
  /* What cannot be an address (no "@", or longer than one can be) is answered
     like a wrong password, before it is used for anything. Deliberately not the
     full isEmailAddress check: the first account comes from ADMIN_EMAIL, which
     no form ever checked, and must always be able to sign in. */
  const plausible = email.length <= 254 && email.includes("@");
  const check = plausible && password ? await checkPassword(email, password, await clientIp()) : null;
  if (!check || check.status !== "ok") {
    return check?.status === "throttled" ? "Too many attempts. Wait 15 minutes and try again." : "That email and password do not match.";
  }
  const next = safeNext(str(form, "next"));
  if (!twoStepSignIn()) {
    await startSession(check.userId);
    redirect(next);
  }
  /* Two-step sign-in: the session starts only once the emailed code is typed in. */
  const pending = await startSignInCode(check.userId, next);
  if (!pending) return "Too many sign-in codes were sent to this account in the last hour. Try again later.";
  const sent = await emailSignInCode(pending.code, pending.user);
  if (!sent.ok) {
    await cancelSignInCode();
    return "Your sign-in code could not be emailed. Try again in a few minutes; if it keeps failing, an Administrator needs to check Settings → Email.";
  }
  redirect("/admin/login/code");
}

/**
 * The sign-in code email. Its subject carries no code (the Email log keeps
 * subjects), and the Email log keeps the body with the code left out.
 */
function emailSignInCode(code: string, user: User) {
  const body = (codeLine: string) =>
    [
      `Hello ${user.name},`,
      "",
      `Your code to sign in to the ${site.name} staff portal (${user.email}) is:`,
      "",
      codeLine,
      "",
      `It works once, for the next ${CODE_MINUTES} minutes.`,
      "If you did not just try to sign in, someone knows your password: change it under My account, or ask an Administrator.",
      "Please do not reply to this email or forward it.",
      "",
      `— ${site.name} staff portal`,
    ].join("\n");
  return sendMail({
    to: user.email,
    subject: `Your sign-in code for the ${site.name} staff portal`,
    text: body(`    ${code}`),
    logText: body("[The code is left out of this log.]"),
    sentBy: null,
  });
}

/** The code page's "Sign in": checks the emailed code. */
export async function verifySignInCodeAction(_prev: string | null, form: FormData): Promise<string | null> {
  const result = await verifySignInCode(str(form, "code"), await clientIp());
  switch (result.status) {
    case "signed-in":
      redirect(safeNext(result.next));
    case "throttled":
      return "Too many attempts. Wait 15 minutes and try again.";
    case "locked":
      redirect("/admin/login?code=locked");
    case "expired":
      redirect("/admin/login?code=expired");
    case "wrong":
      return result.triesLeft === 1
        ? "That code is not right. You have 1 more try."
        : `That code is not right. You have ${result.triesLeft} more tries.`;
  }
}

/** The code page's "Send a new code". */
export async function resendSignInCodeAction(): Promise<{ ok: boolean; message: string }> {
  const fresh = await resendSignInCode();
  if ("error" in fresh) {
    if (fresh.error === "expired") redirect("/admin/login?code=expired");
    return { ok: false, message: fresh.error };
  }
  const sent = await emailSignInCode(fresh.code, fresh.user);
  return sent.ok
    ? { ok: true, message: "A new code is on its way. Use the newest one: the earlier code no longer works." }
    : { ok: false, message: "The new code could not be emailed. Try again in a minute." };
}

/** My account: ends every other session of the signed-in account. */
export async function signOutOtherBrowsersAction(): Promise<void> {
  const me = await requireUser();
  const ended = await signOutOtherBrowsers(me.id);
  if (ended) logActivity(me.id, "signed out of other browsers", String(ended));
  redirect(
    withFlash(
      "/admin/account",
      "ok",
      ended ? `Signed out of ${ended === 1 ? "1 other browser" : `${ended} other browsers`}.` : "No other browser was signed in.",
    ),
  );
}

export async function logoutAction(): Promise<void> {
  await signOut();
  redirect("/admin/login");
}

async function clientIp(): Promise<string> {
  return ((await headers()).get("x-forwarded-for") ?? "").split(",")[0].trim();
}

/* Where an emailed reset or invitation link lands. Built from the configured
   site address, never from the request, so a forged Host header cannot point
   it somewhere else. */
function passwordLink(token: string): string {
  return `${siteUrl()}/admin/reset-password?token=${encodeURIComponent(token)}`;
}

/**
 * The password reset email, for "Forgot your password?" and for an
 * Administrator's "Send password reset link" on Users. The Email log, which
 * everyone who can sign in may read, keeps it with the link left out.
 */
function emailResetLink(token: string, user: User, sentBy: number | null = null) {
  const body = (linkLine: string) =>
    [
      `Hello ${user.name},`,
      "",
      `Someone asked to reset the password for your account on the ${site.name} staff portal (${user.email}).`,
      "",
      `To choose a new password, open this link within the next ${RESET_LINK_MINUTES} minutes:`,
      "",
      linkLine,
      "",
      "The link works once. If you did not ask for this, ignore this email: your password stays as it is.",
      "Please do not reply to this email or forward it: the link in it opens your account.",
      "",
      `— ${site.name} staff portal`,
    ].join("\n");
  return sendMail({
    to: user.email,
    subject: `Reset your password for the ${site.name} staff portal`,
    text: body(passwordLink(token)),
    logText: body("[The reset link is left out of this log.]"),
    sentBy,
  });
}

/** The invitation to a new account, with a link to choose its first password; kept out of the Email log the same way. */
function emailInvitation(token: string, user: User, from: User) {
  const body = (linkLine: string) =>
    [
      `Hello ${user.name},`,
      "",
      `${from.name} has added you to the ${site.name} staff portal. You will sign in with this email address (${user.email}).`,
      "",
      `To choose your password, open this link within the next ${INVITE_LINK_DAYS} days:`,
      "",
      linkLine,
      "",
      `The link works once. After that, sign in at ${siteUrl()}/admin. If you were not expecting this email, ignore it.`,
      "Please do not reply to this email or forward it: the link in it opens your account.",
      "",
      `— ${site.name} staff portal`,
    ].join("\n");
  return sendMail({
    to: user.email,
    subject: `Your account on the ${site.name} staff portal`,
    text: body(passwordLink(token)),
    logText: body("[The invitation link is left out of this log.]"),
    sentBy: from.id,
  });
}

/**
 * "Forgot your password?" — public, like sign-in. The visitor always gets the
 * same answer whether or not the email has an account. Everything that
 * depends on the account (finding it, writing the link, the email and the
 * log) happens after the response (`after`), so neither the reply nor its
 * timing tells anyone who has an account.
 */
export async function requestPasswordResetAction(_prev: string | null, form: FormData): Promise<string | null> {
  const email = str(form, "email").toLowerCase();
  if (!isEmailAddress(email)) return "Enter the email address you sign in with.";
  /* Both brakes count every request, account or not, so neither tells anyone
     whether the address has an account. */
  if (rateLimited(`reset-ip|${await clientIp()}`, 5, 15 * 60 * 1000)) {
    return "Too many requests. Wait 15 minutes and try again.";
  }
  if (rateLimited(`reset-email|${email}`, 3, 60 * 60 * 1000)) {
    return "Too many requests for this address. Wait an hour and try again.";
  }

  after(async () => {
    /* An invitation still waiting to be used is left alone: a reset link would
       replace it, so anyone who knows the address could cancel it from this
       public page. The invitee uses the invitation, or asks an Administrator
       to resend it; once it has expired, this page sends a link as usual. */
    const reset = invitationPending(email) ? null : createPasswordReset(email);
    if (!reset) return;
    await emailResetLink(reset.token, reset.user);
    /* Anyone can ask from the public page, so this records what happened to
       the account, not that its owner asked. */
    logActivity(reset.user.id, "was sent a password reset link");
  });
  redirect("/admin/forgot-password?sent=1");
}

/** Sets a new password through an emailed link, then sends the visitor to sign in. */
export async function resetPasswordAction(_prev: string | null, form: FormData): Promise<string | null> {
  const token = str(form, "token");
  /* Passwords are taken exactly as typed: no trimming. */
  const password = String(form.get("password") ?? "");
  if (password !== String(form.get("confirm") ?? "")) return "The two passwords do not match.";
  if (password.length < 10) return "Passwords must be at least 10 characters.";
  if (rateLimited(`reset-use|${await clientIp()}`, 10, 15 * 60 * 1000)) return "Too many attempts. Wait 15 minutes and try again.";
  const user = resetPassword(token, password);
  if (!user) return "This link has expired, has already been used, or was replaced by a newer one. Ask for a new one.";
  logActivity(user.id, user.invited ? "accepted the invitation and chose a password" : "reset password with an emailed link");
  /* Whoever is signed in on this browser now (a colleague, on a shared office
     computer) is signed out, so the sign-in page shows the confirmation instead
     of sending this person on to the colleague's dashboard. */
  await signOut();
  redirect("/admin/login?reset=1");
}

/** Every public page may show school details, gallery or staff: refresh them all. */
function refreshSite() {
  revalidatePath("/", "layout");
}

/** Only images uploaded to the school's own Cloudinary account are accepted. */
function isOwnUpload(url: string): boolean {
  const cloud = cloudinaryCloud();
  return !!cloud && url.startsWith(`https://res.cloudinary.com/${cloud}/image/upload/`);
}

/* ------------------------------------------------------- school details -- */

export async function saveSiteDetailsAction(_prev: string | null, form: FormData): Promise<string | null> {
  const user = await requireUser();
  const email = str(form, "email");
  if (email && !isEmailAddress(email)) return "The email address does not look right.";
  const phone = str(form, "phone");
  if (phone && !/^[+()\d][\d\s().-]{5,}$/.test(phone)) return "Use digits, spaces, brackets, + or - in the phone number.";
  const socials: Record<string, string> = {};
  for (const { icon, label } of SOCIAL_NETWORKS) {
    const href = str(form, `social_${icon}`);
    if (href && !/^https:\/\/\S+$/.test(href)) return `The ${label} link must start with https://`;
    socials[icon] = href;
  }
  saveSiteDetails({
    phone,
    email,
    addressLines: [str(form, "address1"), str(form, "address2")],
    addressDetail: str(form, "addressDetail"),
    socials,
  });
  logActivity(user.id, "updated school details");
  refreshSite();
  redirect(withFlash("/admin/site", "ok", "Saved. The website shows the new details within a moment."));
}

/* --------------------------------------------------------- applications -- */

export async function setStageAction(form: FormData): Promise<void> {
  const user = await requireUser();
  const id = Number(str(form, "id"));
  const message = getMessage(id);
  const stages = message?.form === "job-application" ? JOB_STAGES : STUDENT_STAGES;
  const stage = str(form, "stage");
  if (message && stages.includes(stage)) {
    setMessageStage(id, stage);
    if (message.status === "new") setMessageStatus(id, "read");
    logActivity(user.id, `application → ${stage}`, message.name);
  }
  redirect(withFlash(safeNext(str(form, "back"), `/admin/inbox/${id}`), "ok", `Moved to “${stage}”.`));
}

export async function saveAdmissionsAction(_prev: string | null, form: FormData): Promise<string | null> {
  const user = await requireUser();
  saveAdmissionsSettings({
    open: form.get("open") === "on",
    intake: str(form, "intake").slice(0, 80),
    note: str(form, "note").slice(0, 1000),
  });
  logActivity(user.id, "updated admissions settings");
  revalidatePath("/how-to-apply");
  redirect(withFlash("/admin/applications", "ok", "Admissions settings saved."));
}

/* -------------------------------------------------------------- careers -- */

function jobInput(form: FormData): JobInput | string {
  const title = str(form, "title");
  if (!title) return "A job title is required.";
  const status = (["draft", "open", "closed"].includes(str(form, "status")) ? str(form, "status") : "draft") as JobInput["status"];
  const closing = str(form, "closing_date");
  if (closing && !/^\d{4}-\d{2}-\d{2}$/.test(closing)) return "The closing date is not valid.";
  const requirements = str(form, "requirements");
  if (status === "open" && !requirements) return "List the requirements before publishing the vacancy.";
  const jobType = str(form, "job_type");
  const category = str(form, "category");
  return {
    slug: str(form, "slug"),
    title: title.slice(0, 160),
    job_type: (JOB_TYPES as readonly string[]).includes(jobType) ? jobType : "Full-time",
    category: (JOB_CATEGORIES as readonly string[]).includes(category) ? category : "Other",
    department: str(form, "department").slice(0, 120),
    location: str(form, "location").slice(0, 160),
    salary: str(form, "salary").slice(0, 120),
    start_date: str(form, "start_date").slice(0, 60),
    closing_date: closing,
    summary: str(form, "summary").slice(0, 600),
    description: str(form, "description").slice(0, 20_000),
    responsibilities: str(form, "responsibilities").slice(0, 10_000),
    requirements: requirements.slice(0, 10_000),
    how_to_apply: str(form, "how_to_apply").slice(0, 4_000),
    status,
  };
}

export async function saveJobAction(_prev: string | null, form: FormData): Promise<string | null> {
  const user = await requireUser();
  const input = jobInput(form);
  if (typeof input === "string") return input;
  const id = Number(str(form, "id")) || undefined;
  const job = saveJob(input, id);
  logActivity(user.id, id ? "updated vacancy" : "created vacancy", job.title);
  revalidatePath("/careers");
  if (str(form, "share") === "1" && job.status === "open") redirect(`/admin/social?from_job=${job.id}`);
  redirect(withFlash(`/admin/careers/${job.id}`, "ok", job.status === "open" ? "Saved and published on /careers." : "Saved."));
}

export async function deleteJobAction(form: FormData): Promise<void> {
  const user = await requireUser();
  const id = Number(str(form, "id"));
  deleteJob(id);
  logActivity(user.id, "deleted vacancy", String(id));
  revalidatePath("/careers");
  redirect(withFlash("/admin/careers", "ok", "Vacancy deleted. Applications already received stay in the Inbox."));
}

/* -------------------------------------------------------------- gallery -- */

/* The gallery follows the Cloudinary library (src/lib/server/gallery.ts), so these
   change the library itself: the nla-hide tag, and the photo's alt and caption. */

function refreshGallery() {
  updateTag(LIBRARY_CACHE_TAG);
  refreshSite();
}

/** After the uploader has put photos straight into the gallery's folder. */
export async function galleryUploadedAction(count: number): Promise<void> {
  const user = await requireUser();
  logActivity(user.id, "added gallery photos", String(count));
  refreshGallery();
}

export async function galleryPhotoAction(form: FormData): Promise<void> {
  const user = await requireUser();
  const publicId = str(form, "id");
  const op = str(form, "op");
  const library = await galleryLibrary();
  if (!library) redirect(withFlash("/admin/gallery", "error", "Cloudinary could not be reached. Try again in a moment."));
  if (!library.some((photo) => photo.publicId === publicId)) {
    redirect(withFlash("/admin/gallery", "error", "That photo is no longer in the library."));
  }
  const back = `/admin/gallery#photo-${photoKey(publicId)}`;
  try {
    if (op === "hide" || op === "show") {
      await setTag(await copiesOf(publicId), HIDE_TAG, op === "hide");
      markHidden(photoKey(publicId), op === "hide");
      logActivity(user.id, op === "hide" ? "hid gallery photo" : "showed gallery photo", publicId);
    } else if (op === "describe") {
      await setDescription(publicId, str(form, "alt").slice(0, 300), str(form, "label").slice(0, 40));
    }
  } catch (error) {
    redirect(withFlash(back, "error", error instanceof Error ? error.message : "Cloudinary refused the change."));
  }
  refreshGallery();
  redirect(
    withFlash(back, "ok", op === "hide" ? "Hidden from the gallery." : op === "show" ? "Back in the gallery." : "Saved."),
  );
}

/* ---------------------------------------------------------------- staff -- */

function staffInput(form: FormData): StaffInput | string {
  const photo = str(form, "photo_url");
  if (!photo) return "Add a portrait photo.";
  const uploaded = isOwnUpload(photo);
  if (!uploaded && !photo.startsWith("/images/staff/") && !photo.startsWith("https://res.cloudinary.com/")) {
    return "Upload the portrait with the Upload button.";
  }
  return {
    name: str(form, "name").slice(0, 120),
    role: str(form, "role").slice(0, 120),
    /* Every card is the same 4:5 portrait: new uploads are cropped around the face. */
    photo: uploaded && !photo.includes("/c_fill,") ? withTransform(photo, "c_fill,g_face,w_700,h_875,q_auto") : photo,
    width: 700,
    height: 875,
    isHead: form.get("is_head") === "on",
  };
}

export async function saveStaffAction(_prev: string | null, form: FormData): Promise<string | null> {
  const user = await requireUser();
  const input = staffInput(form);
  if (typeof input === "string") return input;
  const id = Number(str(form, "id"));
  if (id) updateStaff(id, input);
  else addStaff(input);
  logActivity(user.id, id ? "updated staff card" : "added staff card", input.name || "(unnamed)");
  refreshSite();
  redirect(withFlash(id ? `/admin/staff#staff-${id}` : "/admin/staff", "ok", id ? "Saved." : "Staff member added."));
}

export async function staffOrderAction(form: FormData): Promise<void> {
  const user = await requireUser();
  const id = Number(str(form, "id"));
  const op = str(form, "op");
  if (op === "up" || op === "down") moveStaff(id, op === "up" ? -1 : 1);
  else if (op === "remove") {
    removeStaff(id);
    logActivity(user.id, "removed staff card", String(id));
  }
  refreshSite();
  redirect(withFlash("/admin/staff", "ok", op === "remove" ? "Removed from the Our Teachers page." : "Order saved."));
}

/* ---------------------------------------------------------------- blog -- */

function postInput(form: FormData): PostInput | string {
  const title = str(form, "title");
  if (!title) return "A title is required.";
  const status = str(form, "status") === "published" ? "published" : "draft";
  const date = str(form, "published_at");
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return "The date is not valid.";
  const imageUrl = str(form, "image_url");
  if (imageUrl && !/^(https:\/\/|\/images\/)/.test(imageUrl)) return "The image must be an https:// address.";
  return {
    title: title.slice(0, 200),
    slug: str(form, "slug"),
    category: str(form, "category").slice(0, 40) || "News",
    excerpt: str(form, "excerpt").slice(0, 600),
    body: str(form, "body").slice(0, 50_000),
    image_url: imageUrl,
    image_width: Number(str(form, "image_width")) || 1200,
    image_height: Number(str(form, "image_height")) || 800,
    image_focus: /^\d{1,3}% \d{1,3}%$/.test(str(form, "image_focus")) && imageUrl ? str(form, "image_focus") : "",
    status,
    published_at: date,
  };
}

function refreshBlog(slug?: string) {
  revalidatePath("/blog");
  if (slug) revalidatePath(`/blog/${slug}`);
  revalidatePath("/reviews");
}

export async function savePostAction(_prev: string | null, form: FormData): Promise<string | null> {
  const user = await requireUser();
  const input = postInput(form);
  if (typeof input === "string") return input;
  const id = Number(str(form, "id"));
  const post = id ? updatePost(id, input) : createPost(input, user.id);
  logActivity(user.id, id ? "updated blog post" : "created blog post", post.title);
  refreshBlog(post.slug);

  if (str(form, "share") === "1" && post.status === "published") {
    redirect(`/admin/social?from_post=${post.id}`);
  }
  redirect(withFlash(`/admin/blog/${post.id}`, "ok", post.status === "published" ? "Saved and published." : "Draft saved."));
}

export async function deletePostAction(form: FormData): Promise<void> {
  const user = await requireUser();
  const id = Number(str(form, "id"));
  deletePost(id);
  logActivity(user.id, "deleted blog post", String(id));
  refreshBlog();
  redirect(withFlash("/admin/blog", "ok", "Post deleted."));
}

/* -------------------------------------------------------------- social -- */

export async function createSocialPostAction(_prev: string | null, form: FormData): Promise<string | null> {
  const user = await requireUser();
  const platforms = PLATFORMS.filter((platform) => form.get(`platform_${platform}`) === "on") as Platform[];
  const mediaType = (["image", "video"].includes(str(form, "media_type")) ? str(form, "media_type") : "none") as MediaType;
  const job: SocialJob = {
    caption: str(form, "caption").slice(0, 5000),
    title: str(form, "title").slice(0, 100),
    link: str(form, "link"),
    mediaUrl: mediaType === "none" ? "" : str(form, "media_url"),
    mediaType,
  };
  if (job.link && !/^https?:\/\//.test(job.link)) return "The link must start with https://";
  if (mediaType !== "none" && !/^https:\/\//.test(job.mediaUrl)) return "Upload the photo or video first.";

  const problem = validateSocialPost(job, platforms);
  if (problem) return problem;

  let scheduledAt = new Date().toISOString();
  if (str(form, "when") === "later") {
    const iso = kigaliLocalToIso(str(form, "scheduled_at"));
    if (!iso) return "Choose a date and time to schedule the post.";
    if (new Date(iso).getTime() < Date.now() - 60_000) return "The scheduled time is in the past.";
    scheduledAt = iso;
  }

  queueSocialPost(job, platforms, scheduledAt, user.id);
  logActivity(user.id, "queued social post", `${platforms.join(", ")}: ${job.caption.slice(0, 60)}`);
  after(() => runDueSocialPosts());
  redirect(
    withFlash(
      "/admin/social",
      "ok",
      str(form, "when") === "later" ? "Scheduled." : "Publishing now — refresh in a moment to see each network's result.",
    ),
  );
}

export async function cancelSocialPostAction(form: FormData): Promise<void> {
  await requireUser();
  cancelSocialPost(Number(str(form, "id")));
  redirect(withFlash("/admin/social", "ok", "Scheduled post cancelled."));
}

export async function retrySocialPostAction(form: FormData): Promise<void> {
  await requireUser();
  retrySocialPost(Number(str(form, "id")));
  after(() => runDueSocialPosts());
  redirect(withFlash("/admin/social", "ok", "Retrying the networks that failed."));
}

export async function disconnectAction(form: FormData): Promise<void> {
  const user = await requireAdmin("Only administrators can disconnect social media accounts.");
  const which = str(form, "provider");
  const keys: Record<string, string[]> = {
    meta: ["FACEBOOK_PAGE_TOKEN", "INSTAGRAM_USER_ID"],
    google: ["YOUTUBE_REFRESH_TOKEN"],
    tiktok: ["TIKTOK_REFRESH_TOKEN"],
  };
  for (const key of keys[which] ?? []) setSetting(key, "");
  logActivity(user.id, `disconnected ${which}`);
  redirect(withFlash("/admin/social/accounts", "ok", "Disconnected. Values set in the server environment still apply."));
}

/* ------------------------------------------------------------- reviews -- */

export async function reviewStatusAction(form: FormData): Promise<void> {
  const user = await requireUser();
  const status = str(form, "status") as ReviewStatus;
  const id = Number(str(form, "id"));
  if (status === ("delete" as ReviewStatus)) deleteReview(id);
  else if (["pending", "published", "hidden"].includes(status)) setReviewStatus(id, status);
  logActivity(user.id, `review ${status}`, String(id));
  revalidatePath("/reviews");
  redirect(withFlash("/admin/reviews", "ok", "Review updated."));
}

export async function addReviewAction(_prev: string | null, form: FormData): Promise<string | null> {
  const user = await requireUser();
  const name = str(form, "author_name");
  const body = str(form, "body");
  if (!name || !body) return "Name and review text are required.";
  createReview({
    author_name: name.slice(0, 120),
    relation: str(form, "relation").slice(0, 120),
    rating: Number(str(form, "rating")) || 5,
    body: body.slice(0, 3000),
    email: "",
    source: "manual",
    status: str(form, "publish") === "on" ? "published" : "pending",
  });
  logActivity(user.id, "added review", name);
  revalidatePath("/reviews");
  redirect(withFlash("/admin/reviews", "ok", "Review added."));
}

/* --------------------------------------------------------- inbox/email -- */

/**
 * Where parents' answers to staff email go: the office ("Deliver website
 * enquiries to"). The mailbox the portal sends from holds every reset and
 * invitation link in its Sent folder, so it should be one only Administrators
 * open; replies still reach the office when it is.
 */
function officeReplyTo(): string | undefined {
  return officeRecipients() || undefined;
}

export async function messageStatusAction(form: FormData): Promise<void> {
  await requireUser();
  const id = Number(str(form, "id"));
  const status = str(form, "status") as MessageStatus;
  if (["new", "read", "replied", "archived"].includes(status)) setMessageStatus(id, status);
  redirect(str(form, "back") === "list" ? "/admin/inbox" : `/admin/inbox/${id}`);
}

/** Deletes an enquiry and any files that came with it — e.g. an applicant's CV. */
export async function deleteMessageAction(form: FormData): Promise<void> {
  const user = await requireUser();
  const id = Number(str(form, "id"));
  const message = getMessage(id);
  if (message) {
    deleteAttachmentFiles(id);
    deleteMessage(id);
    logActivity(user.id, "deleted enquiry", `${message.form} ${message.name}`.trim());
  }
  redirect(withFlash("/admin/inbox", "ok", "Deleted, with any attached files."));
}

export async function replyAction(_prev: string | null, form: FormData): Promise<string | null> {
  const user = await requireUser();
  const id = Number(str(form, "id"));
  const message = getMessage(id);
  if (!message) return "Message not found.";
  if (!message.email) return "This enquiry has no email address — call them instead.";
  const body = str(form, "body");
  if (!body) return "Write a reply first.";
  const result = await sendMail({
    to: message.email,
    replyTo: officeReplyTo(),
    subject: str(form, "subject") || "Your enquiry to New Light Academy",
    text: body,
    messageId: id,
    sentBy: user.id,
  });
  if (!result.ok) return `Not sent: ${result.error}`;
  setMessageStatus(id, "replied");
  logActivity(user.id, "replied to enquiry", message.email);
  redirect(withFlash(`/admin/inbox/${id}`, "ok", "Reply sent."));
}

/* Compose sends to at most this many people at a time. */
const MAX_RECIPIENTS = 50;

export async function composeEmailAction(_prev: string | null, form: FormData): Promise<string | null> {
  const user = await requireUser();
  const to = str(form, "to");
  /* Room for the most addresses allowed, each at its longest (254 characters)
     followed by a separator such as ", "; anything longer is refused before it
     is split or checked. */
  if (to.length > MAX_RECIPIENTS * 256) return `The To field is too long: send to at most ${MAX_RECIPIENTS} people at a time.`;
  const recipients = to.split(/[,;\s]+/).filter(Boolean);
  if (!recipients.length || recipients.some((address) => !isEmailAddress(address))) {
    return "Enter one or more valid email addresses.";
  }
  if (recipients.length > MAX_RECIPIENTS) return `Send to at most ${MAX_RECIPIENTS} people at a time.`;
  const subject = str(form, "subject");
  const body = str(form, "body");
  if (!subject || !body) return "Subject and message are required.";
  const result = await sendMail({ to: recipients.join(", "), replyTo: officeReplyTo(), subject, text: body, sentBy: user.id });
  if (!result.ok) return `Not sent: ${result.error}`;
  logActivity(user.id, "sent email", `${subject} → ${recipients.length} recipient(s)`);
  redirect(withFlash("/admin/email", "ok", "Email sent."));
}

/* ------------------------------------------------------------ settings -- */

export async function saveSettingsAction(form: FormData): Promise<void> {
  const user = await requireAdmin("Only administrators can change settings.");
  const group = str(form, "group");
  for (const def of SETTINGS.filter((entry) => entry.group === group)) {
    if (def.secret) {
      /* Secrets are never echoed back: blank means "keep", the checkbox clears. */
      if (form.get(`clear_${def.key}`) === "on") setSetting(def.key, "");
      else if (str(form, def.key)) setSetting(def.key, str(form, def.key));
    } else {
      setSetting(def.key, str(form, def.key));
    }
  }
  logActivity(user.id, "updated settings", group);
  redirect(withFlash(`/admin/settings#${group}`, "ok", "Settings saved."));
}

export async function testEmailAction(form: FormData): Promise<void> {
  const user = await requireAdmin("Only administrators can send a test email from Settings.");
  const problem = await verifyMail();
  if (problem) redirect(withFlash("/admin/settings#email", "error", `SMTP check failed: ${problem}`));
  const to = str(form, "to") || user.email;
  const result = await sendMail({
    to,
    subject: "Test email from the New Light Academy staff portal",
    text: `This is a test sent from ${siteUrl()}/admin/settings. If you are reading it, outgoing email works.`,
    sentBy: user.id,
  });
  redirect(
    withFlash("/admin/settings#email", result.ok ? "ok" : "error", result.ok ? `Test email sent to ${to}.` : `Not sent: ${result.error}`),
  );
}

/* ---------------------------------------------------------------- users -- */

/* Users is for Administrators only: every action here starts with requireAdmin. */
const USERS_REFUSAL = "Only administrators can add, change or remove users.";

/*
 * An account's id is used again after the account is removed, so every Users
 * form also sends the email address the page showed for it (`expect`). A form
 * from a page opened before a change must not act on whichever account has
 * that id now.
 */
const ACCOUNT_CHANGED = "That account has changed since this page was opened. Reload the page and try again.";

function isAccountShown(account: User, form: FormData): boolean {
  return account.email.toLowerCase() === str(form, "expect").toLowerCase();
}

/** Name, email and role from the add and edit forms; `role` stands in when the form sends none. */
function accountInput(form: FormData, role = ""): { name: string; email: string; role: Role } | string {
  const name = str(form, "name").slice(0, 120);
  const email = str(form, "email").toLowerCase();
  const chosen = str(form, "role") || role;
  if (!name) return "Enter their name.";
  if (!isEmailAddress(email)) return "Enter a valid email address.";
  if (!isRole(chosen)) return "Choose Administrator or Editor.";
  return { name, email, role: chosen };
}

/**
 * Users → Add a user. By default an emailed invitation: the account has no
 * usable password until its owner chooses one through the link. Otherwise a
 * temporary password, which the Administrator passes on in person.
 */
export async function addUserAction(_prev: string | null, form: FormData): Promise<string | null> {
  const me = await requireAdmin(USERS_REFUSAL);
  const input = accountInput(form);
  if (typeof input === "string") return input;
  const invite = str(form, "how") !== "password";
  /* Passwords are taken exactly as typed: no trimming. */
  const password = String(form.get("password") ?? "");
  if (invite && !mailConfigured()) {
    return "Outgoing email is not set up, so an invitation cannot be sent. Set a temporary password instead.";
  }
  if (!invite && password.length < 10) return "The temporary password must be at least 10 characters.";
  try {
    createUser(input.email, input.name, invite ? null : password, input.role);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return message.includes("UNIQUE") ? "There is already an account with that email." : message;
  }
  const who = `${input.email} (${ROLE_LABELS[input.role]})`;
  if (!invite) {
    logActivity(me.id, "added user", who);
    redirect(withFlash("/admin/users", "ok", `Account created for ${input.email}. Give them the temporary password privately.`));
  }
  logActivity(me.id, "invited user", who);
  const link = createInvitation(input.email);
  const sent = link ? await emailInvitation(link.token, link.user, me) : null;
  if (!sent?.ok) {
    const why = sent ? `: ${sent.error}` : "";
    redirect(
      withFlash("/admin/users", "error", `Account created for ${input.email}, but the invitation was not sent${why}. Try “Resend invitation”.`),
    );
  }
  redirect(withFlash("/admin/users", "ok", `Invitation sent to ${input.email}. The link works for ${INVITE_LINK_DAYS} days.`));
}

/** Users → Edit: name, email and role. Nobody can change their own role, and the last Administrator stays one. */
export async function saveUserAction(_prev: string | null, form: FormData): Promise<string | null> {
  const me = await requireAdmin(USERS_REFUSAL);
  const account = getUser(Number(str(form, "id")));
  if (!account) return "That account no longer exists.";
  if (!isAccountShown(account, form)) return ACCOUNT_CHANGED;
  /* Your own role is shown locked, and a disabled field is not sent: none means unchanged. */
  const input = accountInput(form, account.role);
  if (typeof input === "string") return input;
  if (input.role !== account.role && account.id === me.id) return "You cannot change your own role. Another Administrator can.";
  try {
    updateUser(account.id, input);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return message.includes("UNIQUE") ? "There is already an account with that email." : message;
  }
  const newEmail = input.email !== account.email;
  if (newEmail || input.name !== account.name) {
    logActivity(me.id, "edited user", newEmail ? `${account.email} → ${input.email}` : input.email);
  }
  if (input.role !== account.role) {
    logActivity(me.id, "changed role", `${input.email}: ${ROLE_LABELS[account.role]} → ${ROLE_LABELS[input.role]}`);
  }
  redirect(
    withFlash(
      "/admin/users",
      "ok",
      /* Your own new address is spelled out: a typo there is noticed while you are
         still signed in, not when the session ends and sign-in fails. */
      newEmail && account.id === me.id
        ? `Saved. From now on you sign in with ${input.email}.`
        : newEmail && account.invited
          ? `Saved. The invitation sent to ${account.email} no longer works: use “Resend invitation” to send one to ${input.email}.`
          : "Saved.",
    ),
  );
}

/**
 * Users → "Send password reset link": the same email and one-hour link as
 * "Forgot your password?". For an account that has not chosen a password yet,
 * "Resend invitation" sends a fresh invitation instead. Either replaces any
 * earlier link.
 */
export async function sendUserLinkAction(form: FormData): Promise<void> {
  const me = await requireAdmin(USERS_REFUSAL);
  const account = getUser(Number(str(form, "id")));
  if (!account) redirect(withFlash("/admin/users", "error", "That account no longer exists."));
  if (!isAccountShown(account, form)) redirect(withFlash("/admin/users", "error", ACCOUNT_CHANGED));
  if (!mailConfigured()) {
    redirect(withFlash("/admin/users", "error", "Outgoing email is not set up (Settings → Email), so no link can be sent."));
  }
  const link = account.invited ? createInvitation(account.email) : createPasswordReset(account.email);
  if (!link) redirect(withFlash("/admin/users", "error", "That account no longer exists."));
  const sent = account.invited
    ? await emailInvitation(link.token, link.user, me)
    : await emailResetLink(link.token, link.user, me.id);
  if (!sent.ok) redirect(withFlash("/admin/users", "error", `Not sent: ${sent.error}`));
  logActivity(me.id, account.invited ? "resent an invitation" : "sent a password reset link", account.email);
  redirect(
    withFlash(
      "/admin/users",
      "ok",
      account.invited
        ? `New invitation sent to ${account.email}. The link works for ${INVITE_LINK_DAYS} days.`
        : `Password reset link sent to ${account.email}. It works for ${RESET_LINK_MINUTES} minutes.`,
    ),
  );
}

/** Users → Remove. Never your own account, and never the last Administrator. */
export async function removeUserAction(form: FormData): Promise<void> {
  const me = await requireAdmin(USERS_REFUSAL);
  const account = getUser(Number(str(form, "id")));
  if (!account) redirect(withFlash("/admin/users", "error", "That account no longer exists."));
  if (!isAccountShown(account, form)) redirect(withFlash("/admin/users", "error", ACCOUNT_CHANGED));
  if (account.id === me.id) redirect(withFlash("/admin/users", "error", "You cannot remove your own account."));
  if (isLastAdmin(account.id)) redirect(withFlash("/admin/users", "error", LAST_ADMIN_ERROR));
  deleteUser(account.id);
  logActivity(me.id, "removed user", account.email);
  redirect(withFlash("/admin/users", "ok", `Removed ${account.email}. They can no longer sign in.`));
}

/* ----------------------------------------------------------- my account -- */

export async function changePasswordAction(_prev: string | null, form: FormData): Promise<string | null> {
  const user = await requireUser();
  const storedHash = () =>
    (db().prepare("SELECT password_hash FROM users WHERE id = ?").get(user.id) as { password_hash: string } | undefined)
      ?.password_hash ?? "";
  const hash = storedHash();
  /* Read again after the check, which takes a moment: the password may have
     been changed meanwhile, from another browser. */
  if (!(await verifyPassword(String(form.get("current") ?? ""), hash)) || storedHash() !== hash) {
    return "Your current password is not right.";
  }
  const next = String(form.get("password") ?? "");
  if (next !== String(form.get("confirm") ?? "")) return "The new passwords do not match.";
  try {
    setPassword(user.id, next);
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  logActivity(user.id, "changed password");
  redirect("/admin/login?changed=1");
}
