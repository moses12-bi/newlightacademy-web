import { definePage } from "@/lib/content/schema";

/**
 * /location — src/app/(site)/location/page.tsx and the sections it renders
 * (src/components/sections/location/). The school's address on the map panel
 * comes from School details, not from here, and the visit form's questions,
 * button and messages stay in code.
 */
export default definePage({
  id: "location",
  path: "/location",
  title: "Location",
  sections: [
    {
      id: "hero",
      title: "Top of the page",
      fields: {
        heading: { type: "text", label: "Heading", default: "Location" },
        lead: {
          type: "lines",
          label: "Introduction",
          default:
            "Find us in Kinyinya, Gasabo district, Kigali. If you have a question, or would like to come and see the school, we are glad to hear from you.",
        },
      },
    },
    {
      id: "map",
      title: "Map",
      description:
        "The panel shown in place of the Google map until a visitor asks for it. The address on it, and the directions inside its text, come from School details.",
      fields: {
        noteStart: {
          type: "text",
          label: "Text before the directions",
          hint: "The panel's text reads: this, then Directions from School details, then the text below.",
          default: "We are in Kinyinya sector, Gasabo district, Kigali —",
        },
        noteEnd: {
          type: "text",
          label: "Text after the directions",
          hint: "Follows the directions directly, so it starts with the full stop that ends that sentence.",
          default: ". The map is loaded from Google: press the button to load it, or open the address in a new tab instead.",
        },
        button: {
          type: "text",
          label: "Button text",
          hint: "The button loads the Google map in place of the panel.",
          default: "Show the map",
        },
        link: {
          type: "text",
          label: "Link text",
          hint: "The link opens the address in Google Maps, in a new tab.",
          default: "Open in Google Maps",
        },
      },
    },
    {
      id: "visit",
      title: "Arrange a visit",
      description: "The heading of the visit form beside the map. The form's questions and button stay as they are.",
      fields: {
        heading: { type: "text", label: "Heading", default: "Arrange a visit" },
      },
    },
    {
      id: "faq",
      title: "Questions",
      description: "The questions and answers near the bottom of the page.",
      fields: {
        questions: {
          type: "items",
          label: "Questions",
          itemLabel: "Question",
          parts: [
            { key: "question", label: "Question", type: "text" },
            { key: "answer", label: "Answer", type: "lines" },
          ],
          default: [
            {
              question: "Which classes does {school} offer?",
              answer:
                "We are a day school for nursery and primary children. Our nursery classes are Baby Class, Middle Class and Top Class, and our primary classes run from P1 to P6, ending with the Primary Leaving Examination.",
            },
            {
              question: "When can my child start at {school}?",
              answer:
                "The best first step is to talk to us. Give us a call or send us a message about the class your child would be joining, and the school office can tell you about places, term dates and what would happen next.",
            },
            {
              question: "Does {school} have a nursery programme?",
              answer:
                "Yes. Our nursery classes welcome young children from around the age of three, in Baby Class, Middle Class and Top Class. They follow the Rwanda national pre-primary curriculum, with plenty of play, language, early numbers and time to make friends, so that children are settled and ready when they move up to P1.",
            },
            {
              question: "How does {school} choose the people who work with children?",
              answer:
                "Caring for other people’s children is a responsibility we take seriously. {school} is accredited by NESA and works to the standards expected of an accredited Rwandan school. If you would like to know more about the people who look after your child, please ask us — we are happy to talk it through.",
            },
            {
              question: "What is your policy regarding pictures and videos of my child?",
              answer:
                "Families feel differently about this, and we would rather hear from you than assume anything. Please ask the school office about pictures and videos of your child, and someone will go through it with you.",
            },
          ],
        },
        button: { type: "text", label: "Button text", hint: "The button opens the FAQ page.", default: "View all" },
      },
    },
    {
      id: "seo",
      title: "Browser tab and search results",
      description: "How the page is named in the browser tab and described by search engines.",
      fields: {
        title: { type: "text", label: "Page title", hint: "The school's name is added after it.", max: 70, default: "Location" },
        description: {
          type: "lines",
          links: false,
          label: "Description",
          hint: "One or two sentences; search engines show about 155 characters.",
          max: 300,
          default:
            "Where to find us in Kinyinya, Gasabo district, Kigali, how to arrange a visit, and answers to questions parents often ask.",
        },
      },
    },
  ],
});
