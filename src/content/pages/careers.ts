import { definePage } from "@/lib/content/schema";

/**
 * /careers — src/app/(site)/careers/page.tsx and the sections it renders
 * (src/components/sections/careers/). The vacancies are not here: staff publish
 * those in the portal's Careers section. The class cards' photos are the
 * Programs page's (src/content/pages/programs.ts), so they are changed there.
 */
export default definePage({
  id: "careers",
  path: "/careers",
  title: "Careers",
  sections: [
    {
      id: "hero",
      title: "Top of the page",
      fields: {
        heading: { type: "text", label: "Heading", default: "Careers" },
        lead: { type: "lines", label: "Introduction", default: "See our open positions below, and apply online." },
      },
    },
    {
      id: "welcome",
      title: "The school welcomes teachers",
      description: "The pale-blue band under the top of the page: the large words, the heading, the text and the four numbered points.",
      fields: {
        display: {
          type: "text",
          label: "Large words",
          hint: "Shown in large letters above the heading. The heading carries on from these words, so the two read as one sentence.",
          default: "{school}",
        },
        heading: { type: "text", label: "Heading", default: "welcomes teachers who would like to work with our children" },
        body: {
          type: "lines",
          label: "Text",
          default:
            "We are a Christian nursery and primary day school in Kinyinya, Kigali, accredited by NESA and following the Rwanda national curriculum. If you would like to teach here, we would be glad to hear from you: our phone number and email address are at the bottom of every page.",
        },
        points: {
          type: "items",
          label: "Numbered points",
          hint: "Numbered 01 to 04; each keeps its icon.",
          itemLabel: "Point",
          fixed: true,
          parts: [{ key: "title", label: "Title", type: "text" }],
          default: [
            { title: "Inclusive school" },
            { title: "National curriculum" },
            { title: "Active learning" },
            { title: "Christian values" },
          ],
        },
      },
    },
    {
      id: "vacancies",
      title: "Open positions",
      description:
        "The heading over the list of vacancies, and the line shown while there are none. The vacancies themselves are published in the portal's Careers section.",
      fields: {
        heading: { type: "text", label: "Heading", default: "Open positions" },
        empty: {
          type: "lines",
          label: "When there are no vacancies",
          hint: "Shown in place of the list while no vacancy is published.",
          default: "There are no open positions at the moment. New vacancies are published here — please check back.",
        },
      },
    },
    {
      id: "classes",
      title: "Class cards",
      description:
        "The four cards for the classes. Each opens that class on the Programs page and shows that class's photo from the Programs page: change the photos there.",
      fields: {
        cards: {
          type: "items",
          label: "Cards",
          hint: "Youngest class first. A new line in a title starts a second line on the card. If a class is renamed on the Programs page, rename it here too.",
          itemLabel: "Card",
          fixed: true,
          parts: [
            /* The whole card is a link: a link typed inside it could not work. */
            { key: "title", label: "Title", type: "lines", links: false },
            { key: "text", label: "Text", type: "lines", links: false },
          ],
          default: [
            { title: "Baby\nClass", text: "Our youngest children, settling into school life and learning through play." },
            { title: "Middle\nClass", text: "Where children build language, curiosity and early number work." },
            { title: "Top\nClass", text: "The last nursery year, preparing children for the step up into P1." },
            {
              title: "Primary\nSchool",
              text: "P1 to P6, following the Rwanda national curriculum towards the Primary Leaving Examination.",
            },
          ],
        },
      },
    },
    {
      id: "links",
      title: "Cards at the bottom",
      description: "The two framed cards at the bottom of the page.",
      fields: {
        cards: {
          type: "items",
          label: "Cards",
          hint: "The first card opens the FAQ page, the second the Schedule a Tour page.",
          itemLabel: "Card",
          fixed: true,
          parts: [
            { key: "title", label: "Title", type: "text" },
            { key: "link", label: "Link text", type: "text" },
          ],
          default: [
            { title: "Common questions", link: "Learn More" },
            { title: "Ask about visiting", link: "Learn More" },
          ],
        },
      },
    },
    {
      id: "seo",
      title: "Browser tab and search results",
      description: "How the page is named in the browser tab and described by search engines.",
      fields: {
        title: { type: "text", label: "Page title", hint: "The school's name is added after it.", max: 70, default: "Careers" },
        description: {
          type: "lines",
          links: false,
          label: "Description",
          hint: "One or two sentences; search engines show about 155 characters.",
          max: 300,
          default:
            "Teaching at {school}, a Christian nursery and primary day school in Kinyinya, Kigali: how to get in touch if you would like to work with our children.",
        },
      },
    },
  ],
});
