import { definePage } from "@/lib/content/schema";

/** /parents — src/app/(site)/parents/page.tsx and the sections it renders. */
export default definePage({
  id: "parents",
  path: "/parents",
  title: "For Our Parents",
  sections: [
    {
      id: "hero",
      title: "Top of the page",
      fields: {
        heading: { type: "text", label: "Heading", default: "For Our Parents" },
      },
    },
    {
      id: "cards",
      title: "Cards",
      description:
        "The eight cards under the heading: three in the top row, two either side of the fox and three in the bottom row. Each card turns over to show a button; card 3 shows words instead.",
      fields: {
        cards: {
          type: "items",
          label: "Cards",
          hint: "Card 1’s button opens Make a Payment, card 2’s About, card 4’s Location, card 5’s Schedule a Tour, card 6’s Daily Schedule, and cards 7 and 8 open Location. Card 3 has no button: its button text shows as plain words on the back.",
          itemLabel: "Card",
          fixed: true,
          parts: [
            { key: "title", label: "Title", type: "text" },
            /* On the front of a card that turns over as the pointer reaches it: a link there could not be clicked. */
            { key: "text", label: "Text", type: "lines", links: false },
            { key: "button", label: "Button text", type: "text" },
          ],
          default: [
            {
              title: "School Payments",
              text: "Please contact the school office for the current fee payment details.",
              button: "Read more",
            },
            {
              title: "School Readiness",
              text: "We help every child settle in gently and grow ready for the next step.",
              button: "More",
            },
            {
              title: "School Information",
              text: "Would you like to know more about {school}? Get in touch and we will be glad to help.",
              button: "Ask the school office",
            },
            {
              title: "Finding Us",
              text: "Kinyinya, Gasabo, Kigali,\nnear the Kinyinya bus station.",
              button: "Directions",
            },
            {
              title: "A Warm Welcome",
              text: "You want to know your child is safe, happy and well cared for.",
              button: "Schedule a tour",
            },
            {
              title: "The School Day",
              text: "See how a day with us is shaped around learning, play and care.",
              button: "Read more",
            },
            {
              title: "Our Classes",
              text: "Baby Class, Middle Class and Top Class, then P1 to P6.",
              button: "Request info",
            },
            {
              title: "Reporting an Absence",
              text: "If your child cannot come to school, please let the school office know.",
              button: "Tell us",
            },
          ],
        },
      },
    },
    {
      id: "visit",
      title: "Come and visit us",
      description:
        "The band at the bottom of the page: the school's address beside the enquiry form. The address, phone number and email come from School details; the form's own questions, button and messages stay as they are.",
      fields: {
        word: {
          type: "text",
          label: "Large word",
          hint: "The big handwritten word above the address and the form; the heading carries on from it.",
          default: "Come",
        },
        heading: { type: "text", label: "Heading", hint: "Above the form.", default: "and visit us." },
        lead: {
          type: "lines",
          label: "Introduction",
          default:
            "Tell us a little about your family and we will be in touch. We would love to welcome you to {school} and show you around.",
        },
        phone: { type: "text", label: "Label above the phone number", default: "Phone:" },
        email: { type: "text", label: "Label above the email address", default: "Email:" },
      },
    },
    {
      id: "seo",
      title: "Browser tab and search results",
      description: "How the page is named in the browser tab and described by search engines.",
      fields: {
        title: { type: "text", label: "Page title", hint: "The school's name is added after it.", max: 70, default: "For Our Parents" },
        description: {
          type: "lines",
          links: false,
          label: "Description",
          hint: "One or two sentences; search engines show about 155 characters.",
          max: 300,
          default:
            "School payments, finding us in Kinyinya, the shape of the school day and how to let us know about an absence — the things {school} families ask us most, in one place.",
        },
      },
    },
  ],
});
