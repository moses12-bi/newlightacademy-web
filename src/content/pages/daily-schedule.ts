import { definePage } from "@/lib/content/schema";

/** /daily-schedule — src/app/(site)/daily-schedule/page.tsx and the list it renders. */
export default definePage({
  id: "daily-schedule",
  path: "/daily-schedule",
  title: "Daily Schedule",
  sections: [
    {
      id: "hero",
      title: "Top of the page",
      description: "The heading and introduction in the left-hand column, which stays in view as the page scrolls.",
      fields: {
        heading: { type: "text", label: "Heading", default: "Daily schedule" },
        lead: {
          type: "lines",
          label: "Introduction",
          default:
            "Our days give children time to learn together with their teacher and time to explore, ask questions and play. The timetable for your child’s class is shared with you when they join us.",
        },
      },
    },
    {
      id: "schedule",
      title: "Schedule",
      description: "The blocks beside the heading, one under another, each with a heading and a short text.",
      fields: {
        entries: {
          type: "items",
          label: "Blocks",
          itemLabel: "Block",
          parts: [
            { key: "heading", label: "Heading", type: "text" },
            { key: "note", label: "Text", type: "lines" },
          ],
          default: [
            {
              heading: "What we want from a school day",
              note: "Every class follows the Rwanda national curriculum, and we want each day to leave children feeling settled, curious and cared for.",
            },
            {
              heading: "Different for each class",
              note: "A day in Baby Class does not look like a day in P5, and pupils in the primary classes are working towards the Primary Leaving Examination at the end of P6. If you would like to know how a particular class spends its day, please ask the school office.",
            },
            {
              heading: "The timetable for your child",
              note: "We have not published start and finish times or a class timetable here. The school office can tell you the times for your child's class.",
            },
            {
              heading: "Ask us anything",
              note: "If you would like to know more about how a school day runs before you apply, please get in touch. Our phone number and email address are at the bottom of every page, and you are welcome to ask about visiting us and seeing a school day for yourself.",
            },
          ],
        },
      },
    },
    {
      id: "seo",
      title: "Browser tab and search results",
      description: "How the page is named in the browser tab and described by search engines.",
      fields: {
        title: { type: "text", label: "Page title", hint: "The school's name is added after it.", max: 70, default: "Daily Schedule" },
        description: {
          type: "lines",
          links: false,
          label: "Description",
          hint: "One or two sentences; search engines show about 155 characters.",
          max: 300,
          default:
            "How a school day is shaped at {school}, and how families are given the timetable for their own child's class.",
        },
      },
    },
  ],
});
