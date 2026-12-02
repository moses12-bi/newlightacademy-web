import { definePage } from "@/lib/content/schema";

/**
 * /blog — src/app/(site)/blog/page.tsx and the archive it renders (BlogFeed).
 * The posts themselves are not here: staff write them in the portal's Blog
 * section.
 */
export default definePage({
  id: "blog",
  path: "/blog",
  title: "Blog",
  sections: [
    {
      id: "hero",
      title: "Top of the page",
      fields: {
        heading: { type: "text", label: "Heading", default: "Blog" },
      },
    },
    {
      id: "posts",
      title: "Posts",
      description: "The words around the list of posts. The posts themselves are written in Blog.",
      fields: {
        more: {
          type: "text",
          label: "Link text",
          hint: "Under each post's summary; it opens the post.",
          default: "Continue reading ➝",
        },
        empty: {
          type: "lines",
          label: "No posts yet",
          hint: "Shown in place of the list while no post is published.",
          default: "There are no posts here yet. News from the school will appear on this page.",
        },
      },
    },
    {
      id: "facebook",
      title: "Facebook card",
      description:
        "The card beside the posts. It only shows once a Facebook page is set in School details, and its button opens that page.",
      fields: {
        title: { type: "text", label: "Heading", default: "{school} on Facebook" },
        body: {
          type: "lines",
          label: "Text",
          default: "Follow us on Facebook for news, photos and updates from the school.",
        },
        link: { type: "text", label: "Button text", default: "Open our Facebook page" },
      },
    },
    {
      id: "seo",
      title: "Browser tab and search results",
      description: "How the page is named in the browser tab and described by search engines.",
      fields: {
        title: { type: "text", label: "Page title", hint: "The school's name is added after it.", max: 70, default: "Blog" },
        description: {
          type: "lines",
          links: false,
          label: "Description",
          hint: "One or two sentences; search engines show about 155 characters.",
          max: 300,
          default:
            "News and updates from {school} in Kinyinya, Kigali — life at school, learning and the children we care for.",
        },
      },
    },
  ],
});
