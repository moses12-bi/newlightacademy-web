import { definePage } from "@/lib/content/schema";

/**
 * /schedule-a-tour — src/app/(site)/schedule-a-tour/page.tsx. The tour form
 * below the top of the page (TourForm) has no heading or introduction of its
 * own; its questions, button and messages stay in code.
 */
export default definePage({
  id: "schedule-a-tour",
  path: "/schedule-a-tour",
  title: "Schedule a Tour",
  sections: [
    {
      id: "hero",
      title: "Top of the page",
      fields: {
        heading: { type: "text", label: "Heading", default: "Schedule a Tour" },
        lead: {
          type: "lines",
          label: "Introduction",
          default: "A school is best judged by walking around it. Tell us about your family and when would suit you.",
        },
      },
    },
    {
      id: "seo",
      title: "Browser tab and search results",
      description: "How the page is named in the browser tab and described by search engines.",
      fields: {
        title: { type: "text", label: "Page title", hint: "The school's name is added after it.", max: 70, default: "Schedule a Tour" },
        description: {
          type: "lines",
          links: false,
          label: "Description",
          hint: "One or two sentences; search engines show about 155 characters.",
          max: 300,
          default:
            "Tell us about your family and when you would like to come, and ask the {school} office anything you need to know.",
        },
      },
    },
  ],
});
