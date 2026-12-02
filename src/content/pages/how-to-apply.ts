import { definePage } from "@/lib/content/schema";

/** /how-to-apply — src/app/(site)/how-to-apply/page.tsx and the sections it renders. */
export default definePage({
  id: "how-to-apply",
  path: "/how-to-apply",
  title: "How to Apply",
  sections: [
    {
      id: "hero",
      title: "Top of the page",
      fields: {
        heading: { type: "text", label: "Heading", default: "How to Apply" },
        lead: {
          type: "lines",
          label: "Introduction",
          default: "Welcome to {school}. We look forward to getting to know you, your child and your family.",
        },
      },
    },
    {
      id: "choices",
      title: "Cards",
      description: "The three cards under the top of the page. Each one turns over to show a button.",
      fields: {
        cards: {
          type: "items",
          label: "Cards",
          hint: "The first card's button opens the Location page, the second's jumps down to the application form, the third's opens the Schedule a Tour page.",
          itemLabel: "Card",
          fixed: true,
          parts: [
            { key: "title", label: "Title", type: "text" },
            { key: "text", label: "Text", type: "text" },
            { key: "button", label: "Button text", type: "text" },
          ],
          default: [
            {
              title: "Request Info",
              text: "Ask us about the classes at {school}, how we teach and how to apply.",
              button: "Request info",
            },
            {
              title: "Apply Today",
              text: "Start your application and tell us about your child.",
              button: "Apply now",
            },
            {
              title: "Schedule a Tour",
              text: "Come and see the school for yourself, and meet the people who will teach your child.",
              button: "Schedule a tour",
            },
          ],
        },
      },
    },
    {
      id: "steps",
      title: "Steps",
      description: "The four numbered steps.",
      fields: {
        steps: {
          type: "items",
          label: "Steps",
          hint: "The first and last steps open the Daily Schedule page, the second the Schedule a Tour page and the third the Parents page.",
          itemLabel: "Step",
          fixed: true,
          parts: [
            { key: "title", label: "Title", type: "text" },
            { key: "text", label: "Text", type: "text" },
          ],
          default: [
            { title: "Get in touch", text: "Contact the school office" },
            { title: "Application", text: "Tell us about your child" },
            { title: "Your questions", text: "Ask us anything you need to know" },
            { title: "Deciding together", text: "Whether {school} is right for your child" },
          ],
        },
      },
    },
    {
      id: "form",
      title: "Application form",
      description: "The words above the form. The form's own questions, buttons and messages stay as they are.",
      fields: {
        closedNote: {
          type: "lines",
          label: "Introduction while applications are closed",
          hint: "Shown above the short enquiry form while online applications are closed (Applications in the portal).",
          default: "Online applications are closed at the moment. Send us your details and we will tell you when places open.",
        },
        openHeading: {
          type: "text",
          label: "Heading while applications are open",
          hint: "Shown above the full application form while online applications are open; the intake set in Applications is added after it.",
          default: "Apply online",
        },
      },
    },
    {
      id: "seo",
      title: "Browser tab and search results",
      description: "How the page is named in the browser tab and described by search engines.",
      fields: {
        title: { type: "text", label: "Page title", hint: "The school's name is added after it.", max: 70, default: "How to Apply" },
        description: {
          type: "lines",
          links: false,
          label: "Description",
          hint: "One or two sentences; search engines show about 155 characters.",
          max: 300,
          default: "Welcome to {school}. Ask us about the school, ask about visiting, or tell us about your child.",
        },
      },
    },
  ],
});
