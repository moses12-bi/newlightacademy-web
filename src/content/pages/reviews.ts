import { definePage } from "@/lib/content/schema";

/**
 * /reviews — src/app/(site)/reviews/page.tsx. The reviews themselves are not
 * here: staff publish them in the portal's Reviews section. The review form's
 * fields, button and thank-you message stay in code (ReviewForm.tsx).
 */
export default definePage({
  id: "reviews",
  path: "/reviews",
  title: "Parent reviews",
  sections: [
    {
      id: "hero",
      title: "Top of the page",
      fields: {
        heading: { type: "text", label: "Heading", default: "Parent reviews" },
      },
    },
    {
      id: "list",
      title: "Reviews",
      description: "Reviews appear here once they are published in Reviews.",
      fields: {
        empty: {
          type: "lines",
          label: "No reviews yet",
          hint: "Shown in place of the reviews while none is published.",
          default: "Be the first family to share your experience of {school}.",
        },
      },
    },
    {
      id: "form",
      title: "Share your experience",
      description: "The heading and introduction above the review form.",
      fields: {
        heading: { type: "text", label: "Heading", default: "Share your experience" },
        intro: {
          type: "lines",
          label: "Introduction",
          default: "Reviews are read by the school before they appear on this page.",
        },
      },
    },
    {
      id: "seo",
      title: "Browser tab and search results",
      description: "How the page is named in the browser tab and described by search engines.",
      fields: {
        title: { type: "text", label: "Page title", hint: "The school's name is added after it.", max: 70, default: "Parent reviews" },
        description: {
          type: "lines",
          links: false,
          label: "Description",
          hint: "One or two sentences; search engines show about 155 characters.",
          max: 300,
          default:
            "What parents say about {school} in Kinyinya, Kigali — and a place to share your own experience.",
        },
      },
    },
  ],
});
