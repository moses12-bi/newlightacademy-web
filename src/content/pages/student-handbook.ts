import { definePage } from "@/lib/content/schema";

/** /student-handbook — src/app/(site)/student-handbook/page.tsx and the sections it renders. */
export default definePage({
  id: "student-handbook",
  path: "/student-handbook",
  title: "Student Handbook",
  sections: [
    {
      id: "hero",
      title: "Top of the page",
      fields: {
        heading: { type: "text", label: "Heading", default: "Student Handbook" },
        lead: {
          type: "lines",
          label: "Introduction",
          default:
            "Please contact the school office with any question about the school day at {school}. We have not published a parent and pupil handbook on this site.",
        },
      },
    },
    {
      id: "intro",
      title: "Parent and Pupil Handbook",
      description: "The photo and the white card beside it.",
      fields: {
        heading: { type: "text", label: "Heading", default: "{school}'s Parent and Pupil Handbook" },
        body: {
          type: "lines",
          label: "Text",
          default:
            "A parent and pupil handbook gathers the practical things families ask about — how the school day works, what we ask of pupils and how to reach us when you need to.\nWe have not published one here. Please contact the school office with any question, or read the short note below.",
        },
        unavailable: {
          type: "text",
          label: "Words in place of a download",
          hint: "Shown where a download button would be, until the school has a handbook file to link.",
          default: "Ask the school office",
        },
        button: { type: "text", label: "Button text", hint: "The button jumps down to the text below.", default: "Read" },
        photo: {
          type: "image",
          label: "Photo",
          default: {
            src: "/images/school/line-up-by-the-murals.webp",
            alt: "Pupils in yellow and green shirts line up on an outdoor court in front of a brick school building with world-map murals and palm trees",
            width: 1800,
            height: 990,
          },
        },
      },
    },
    {
      id: "body",
      title: "Handbook text",
      description:
        "The text at the bottom of the page. Each topic is a heading (shown in capitals) and its paragraphs; when the school has its own handbook, its topics can be added here.",
      fields: {
        sections: {
          type: "items",
          label: "Topics",
          itemLabel: "Topic",
          parts: [
            { key: "heading", label: "Heading", type: "text" },
            { key: "body", label: "Text", type: "paragraphs" },
          ],
          default: [
            {
              heading: "Ask us about the school day",
              body: "{school} is a Christian nursery and primary day school in Kinyinya, Gasabo. We follow the Rwanda national curriculum, and we want every child in our care to feel safe, known and encouraged.\n\nA parent and pupil handbook gathers the practical things families ask about — how the school day works, what we ask of pupils, and how to reach us. We have not published a version of it here, because a handbook is something parents rely on and it should be the school's own words, not a stand-in.\n\nPlease contact the school office with any question at all. We are always glad to hear from parents.",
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
        title: { type: "text", label: "Page title", hint: "The school's name is added after it.", max: 70, default: "Student Handbook" },
        description: {
          type: "lines",
          links: false,
          label: "Description",
          hint: "One or two sentences; search engines show about 155 characters.",
          max: 300,
          default:
            "Please contact the school office with any question about the school day at {school}. We have not published a parent and pupil handbook on this site.",
        },
      },
    },
  ],
});
