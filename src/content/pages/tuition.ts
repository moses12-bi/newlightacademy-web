import { definePage } from "@/lib/content/schema";

/** The parts of one class card: both rows of cards hold three of these. */
const CLASS_CARD_PARTS = [
  { key: "name", label: "Class name", type: "text" },
  { key: "level", label: "Level", type: "text" },
  { key: "points", label: "Points (one per line)", type: "lines" },
  { key: "button", label: "Button text", type: "text" },
] as const;

/**
 * /tuition — src/app/(site)/tuition/page.tsx and the sections it renders
 * (src/components/sections/tuition/).
 *
 * The class cards carry no fees: the school has not published a fee schedule,
 * so every card shows its class, level and points, then the button, and the
 * page sends parents to the school office for figures.
 */
export default definePage({
  id: "tuition",
  path: "/tuition",
  title: "Tuition",
  sections: [
    {
      id: "hero",
      title: "Top of the page",
      fields: {
        heading: { type: "text", label: "Heading", default: "Tuition" },
        lead: {
          type: "lines",
          label: "Introduction",
          default: "The classes we offer, and how to ask the school office about fees.",
        },
      },
    },
    {
      id: "nursery",
      title: "Nursery classes",
      description: "The first row of class cards.",
      fields: {
        cards: {
          type: "items",
          label: "Cards",
          hint: "Each card's button opens the How to Apply page.",
          itemLabel: "Card",
          fixed: true,
          parts: CLASS_CARD_PARTS,
          default: [
            { name: "Baby Class", level: "Pre-primary", points: "Ages 3 - 4", button: "Apply now" },
            { name: "Middle Class", level: "Pre-primary", points: "Ages 4 - 5", button: "Apply now" },
            { name: "Top Class", level: "Pre-primary", points: "Ages 5 - 6", button: "Apply now" },
          ],
        },
      },
    },
    {
      id: "primary",
      title: "Primary classes",
      description: "The second row of class cards.",
      fields: {
        cards: {
          type: "items",
          label: "Cards",
          hint: "Each card's button opens the How to Apply page.",
          itemLabel: "Card",
          fixed: true,
          parts: CLASS_CARD_PARTS,
          default: [
            { name: "P1 - P2", level: "Lower primary", points: "Reading, writing and number", button: "Apply now" },
            { name: "P3 - P4", level: "Middle primary", points: "The Rwanda national curriculum", button: "Apply now" },
            { name: "P5 - P6", level: "Upper primary", points: "Towards the P6 examination", button: "Apply now" },
          ],
        },
      },
    },
    {
      id: "help",
      title: "We are here to help you plan ahead",
      fields: {
        word: {
          type: "text",
          label: "Large word",
          hint: "Printed in large letters before the heading, so that the two read as one sentence.",
          default: "We",
        },
        heading: { type: "text", label: "Heading", default: "are here to help you plan ahead" },
        body: {
          type: "lines",
          label: "Text",
          default:
            "We know that fees are part of choosing a school, and we would rather talk about them with you than leave you guessing. {school} does not list its fees on this page — please ask the school office, and they will tell you what applies to your child. Get in touch before you apply, or at any point along the way — we are always happy to talk.",
        },
      },
    },
    {
      id: "support",
      title: "Cards at the bottom of the page",
      fields: {
        cards: {
          type: "items",
          label: "Cards",
          hint: "In order, the cards open the Make a Payment, How to Apply and For Our Parents pages.",
          itemLabel: "Card",
          fixed: true,
          parts: [
            { key: "title", label: "Title", type: "text" },
            { key: "text", label: "Text", type: "text" },
          ],
          default: [
            { title: "Fees", text: "Fees are not listed on this site — please ask the school office." },
            { title: "Joining Us", text: "How to apply for a place, from Baby Class through to P6." },
            { title: "For Parents", text: "Practical information for the families already learning with us." },
          ],
        },
      },
    },
    {
      id: "seo",
      title: "Browser tab and search results",
      description: "How the page is named in the browser tab and described by search engines.",
      fields: {
        title: { type: "text", label: "Page title", hint: "The school's name is added after it.", max: 70, default: "Tuition" },
        description: {
          type: "lines",
          links: false,
          label: "Description",
          hint: "One or two sentences; search engines show about 155 characters.",
          max: 300,
          default:
            "The classes {school} offers, from Baby Class to P6, and how to ask the school office about fees.",
        },
      },
    },
  ],
});
