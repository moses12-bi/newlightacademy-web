import { definePage } from "@/lib/content/schema";

/**
 * /gallery — src/app/(site)/gallery/page.tsx and its photo grid
 * (GalleryJustified). The photos themselves are not here: staff add, hide and
 * describe them in the portal's Gallery section.
 */
export default definePage({
  id: "gallery",
  path: "/gallery",
  title: "Gallery",
  sections: [
    {
      id: "intro",
      title: "Top of the page",
      fields: {
        heading: { type: "text", label: "Heading", default: "Gallery" },
      },
    },
    {
      id: "photos",
      title: "Photos",
      description:
        "The photos and their labels are added, hidden and described in Gallery. While there are more than 40 photos, a button and a line that counts them sit under the photos: the website fills in the numbers, and the words around them are below.",
      fields: {
        more: {
          type: "text",
          label: "Button text",
          hint: "The button under the photos while there are more than 40; each press shows 40 more.",
          default: "Show more photos",
        },
        shownBefore: {
          type: "text",
          label: "Count while more photos remain: words before the number shown",
          hint: "The line reads “Showing 40 of 189 photos” while more photos can be shown.",
          default: "Showing",
        },
        shownBetween: {
          type: "text",
          label: "Count while more photos remain: words between the two numbers",
          default: "of",
        },
        shownAfter: {
          type: "text",
          label: "Count while more photos remain: words after the total",
          default: "photos",
        },
        allBefore: {
          type: "text",
          label: "Count once every photo is shown: words before the total",
          hint: "The line reads “Showing all 189 photos” once every photo is shown.",
          default: "Showing all",
        },
        allAfter: {
          type: "text",
          label: "Count once every photo is shown: words after the total",
          default: "photos",
        },
      },
    },
    {
      id: "seo",
      title: "Browser tab and search results",
      description: "How the page is named in the browser tab and described by search engines.",
      fields: {
        title: { type: "text", label: "Page title", hint: "The school's name is added after it.", max: 70, default: "Gallery" },
        description: {
          type: "lines",
          links: false,
          label: "Description",
          hint: "One or two sentences; search engines show about 155 characters.",
          max: 300,
          default: "Photographs of nursery and primary school life at {school}.",
        },
      },
    },
  ],
});
