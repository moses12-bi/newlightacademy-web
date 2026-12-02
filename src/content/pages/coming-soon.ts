import { definePage } from "@/lib/content/schema";

/**
 * /coming-soon — src/app/(site)/coming-soon/page.tsx and its panel
 * (ComingSoonPanel). The email form's field, button and thank-you message stay
 * in code.
 */
export default definePage({
  id: "coming-soon",
  path: "/coming-soon",
  title: "Coming Soon",
  sections: [
    {
      id: "intro",
      title: "Top of the page",
      description: "The heading and the line above the email form.",
      fields: {
        heading: { type: "text", label: "Heading", default: "This page is on its way" },
        text: {
          type: "lines",
          label: "Text",
          hint: "Shown in capital letters under the heading.",
          default: "Leave your email address and we will tell you when it is ready.",
        },
      },
    },
    {
      id: "seo",
      title: "Browser tab and search results",
      description: "How the page is named in the browser tab and described by search engines.",
      fields: {
        title: { type: "text", label: "Page title", hint: "The school's name is added after it.", max: 70, default: "Coming Soon" },
        description: {
          type: "lines",
          links: false,
          label: "Description",
          hint: "One or two sentences; search engines show about 155 characters.",
          max: 300,
          default:
            "This part of the {school} website is still being built. Leave your email address and we will let you know when it is ready.",
        },
      },
    },
  ],
});
