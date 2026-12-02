import { definePage } from "@/lib/content/schema";

/** /admissions — src/app/(site)/admissions/page.tsx and the sections it renders. */
export default definePage({
  id: "admissions",
  path: "/admissions",
  title: "Admissions",
  sections: [
    {
      id: "hero",
      title: "Top of the page",
      fields: {
        heading: { type: "text", label: "Heading", default: "Admissions" },
        lead: {
          type: "lines",
          label: "Introduction",
          default: "We are glad you are thinking of us. Here is how joining {school} works.",
        },
      },
    },
    {
      id: "start",
      title: "Where to start",
      description: "The band under the top of the page: a heading and three short columns, each ending in a link.",
      fields: {
        heading: { type: "text", label: "Heading", default: "Where to start" },
        visitTitle: {
          type: "text",
          label: "First column: title",
          hint: "Shown in bold.",
          default: "Come and see us ( nursery & primary )",
        },
        visitLink: {
          type: "text",
          label: "First column: link text",
          hint: "The link opens the Schedule a Tour page.",
          default: "Ask about visiting",
        },
        applyNote: {
          type: "lines",
          label: "Second column: text",
          hint: "The line above the bold title.",
          default: "Ask us which places are open.",
        },
        applyTitle: { type: "text", label: "Second column: title", hint: "Shown in bold.", default: "Applying for a place" },
        applyLink: {
          type: "text",
          label: "Second column: link text",
          hint: "The link opens the How to Apply page.",
          default: "See how to apply",
        },
        feesNote: {
          type: "lines",
          label: "Third column: text",
          hint: "The line above the bold title.",
          default: "Confirmed with the school office.",
        },
        feesTitle: { type: "text", label: "Third column: title", hint: "Shown in bold.", default: "Fees and arrangements" },
        feesLink: {
          type: "text",
          label: "Third column: link text",
          hint: "The link opens the Tuition page.",
          default: "Ask about fees",
        },
      },
    },
    {
      id: "education",
      title: "Education for your child",
      fields: {
        heading: { type: "text", label: "Heading", default: "Education for your child at {school}" },
        body: {
          type: "lines",
          label: "Text",
          default:
            "We are a Christian day school in Kinyinya offering nursery and primary education, following the Rwanda national curriculum from Baby Class through to P6. Children learn here through curiosity, care and steady foundational skills, and they leave us confident and ready for the next step. If you would like to know whether we are the right school for your child, the best thing to do is come and talk to us.",
        },
        button: { type: "text", label: "Button text", hint: "The button opens the About page.", default: "Read more" },
      },
    },
    {
      id: "askUs",
      title: "Cards",
      description: "The six framed cards under “Education for your child”, in two rows of three.",
      fields: {
        cards: {
          type: "items",
          label: "Cards",
          hint: "The first three make the top row, the other three the second row. Each card keeps its icon.",
          itemLabel: "Card",
          fixed: true,
          parts: [{ key: "title", label: "Title", type: "text" }],
          default: [
            { title: "Asking about a place" },
            { title: "Nursery: Baby, Middle and Top Class" },
            { title: "Primary: P1 to P6" },
            { title: "Joining partway through the year" },
            { title: "Arranging a visit to the school" },
            { title: "Anything else you would like to ask" },
          ],
        },
        caption: { type: "text", label: "Caption", hint: "Shown under the title of every card.", default: "Talk to us" },
      },
    },
    {
      id: "family",
      title: "Our school would love to learn about you",
      fields: {
        word: {
          type: "text",
          label: "Large word",
          hint: "The word set very large above the heading; the heading carries on from it. Keep it to one short word.",
          default: "Our",
        },
        heading: {
          type: "text",
          label: "Heading",
          hint: "It finishes the sentence the large word starts, so it begins with a small letter.",
          default: "school would love to learn about you and your family.",
        },
        body: {
          type: "lines",
          label: "Text",
          default:
            "{school} is a welcoming Christian school offering a continuous education from nursery through to P6. We are an inclusive school, and families from across our community are welcome here. Tell us about your child, and ask us anything you need to know before you choose a school.",
        },
      },
    },
    {
      id: "steps",
      title: "Steps",
      description: "The three numbered steps at the bottom of the page.",
      fields: {
        steps: {
          type: "items",
          label: "Steps",
          hint: "The first and third steps open the Schedule a Tour page, the second the How to Apply page.",
          itemLabel: "Step",
          fixed: true,
          parts: [
            { key: "title", label: "Title", type: "text" },
            { key: "text", label: "Text", type: "text" },
          ],
          default: [
            { title: "First step", text: "Ask us about coming to see {school}." },
            { title: "Second step", text: "Send us an application and tell us about your child." },
            { title: "Third step", text: "Ask us anything you still want to know." },
          ],
        },
      },
    },
    {
      id: "seo",
      title: "Browser tab and search results",
      description: "How the page is named in the browser tab and described by search engines.",
      fields: {
        title: { type: "text", label: "Page title", hint: "The school's name is added after it.", max: 70, default: "Admissions" },
        description: {
          type: "lines",
          links: false,
          label: "Description",
          hint: "One or two sentences; search engines show about 155 characters.",
          max: 300,
          default:
            "How to start, what to ask about and the three steps from your first visit to a place at {school}, a nursery and primary school in Kinyinya, Kigali.",
        },
      },
    },
  ],
});
