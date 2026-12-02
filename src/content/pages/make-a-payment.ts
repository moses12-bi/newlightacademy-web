import { definePage } from "@/lib/content/schema";

/**
 * /make-a-payment — src/app/(site)/make-a-payment/page.tsx and the sections it
 * renders (src/components/sections/make-a-payment/). The question form at the
 * bottom (PaymentForm) is a form, so its fields and messages stay in code.
 */
export default definePage({
  id: "make-a-payment",
  path: "/make-a-payment",
  title: "Make a Payment",
  sections: [
    {
      id: "hero",
      title: "Top of the page",
      fields: {
        heading: { type: "text", label: "Heading", default: "Make a Payment" },
        lead: {
          type: "lines",
          label: "Introduction",
          default: "Welcome to {school}. Please contact the school office for the current fee payment details.",
        },
      },
    },
    {
      id: "fees",
      title: "Paying school fees",
      description: "The white card beside the classroom photo.",
      fields: {
        heading: { type: "text", label: "Heading", default: "Paying school fees at {school}" },
        body: {
          type: "paragraphs",
          label: "Text",
          default:
            "We know that school fees are a serious commitment for a family, and we would rather explain them to you properly than leave you to work them out from a web page.\n\nPlease contact the school office for the current fee details and the ways you can pay. We will be glad to talk them through with you and to answer any question you have.",
        },
        button: {
          type: "text",
          label: "Button text",
          hint: "The button opens the Location page.",
          default: "Contact the school office",
        },
        photo: {
          type: "image",
          label: "Photo",
          default: {
            src: "/images/school/classroom-lesson.webp",
            alt: "A teacher in a white coat talks to a class of young pupils seated at shared wooden desks, with charts on the classroom wall",
            width: 1600,
            height: 1040,
          },
        },
      },
    },
    {
      id: "payments",
      title: "Fees and payments",
      description: "The first half of the second white card, beside the photo of pupils on the bus.",
      fields: {
        heading: { type: "text", label: "Heading", default: "Fees and payments" },
        intro: {
          type: "lines",
          label: "Introduction",
          default:
            "We publish no figures and no account details on this page. Anything to do with money is best taken up with the school itself, so that you always know exactly what you are paying and who you are paying.",
        },
        body: {
          type: "paragraphs",
          label: "Text",
          default:
            "Questions about what is due for your child’s class, when it is due and the ways you may pay are all best put to the school office. If anything is unclear, ask us — it is a fair question and we are happy to answer it.\n\nIf you ever receive payment instructions that do not appear to come from us, please check with the school office before acting on them.",
        },
        photo: {
          type: "image",
          label: "Photo",
          default: {
            src: "/images/school/pupils-on-the-bus.webp",
            alt: "Smiling pupils in yellow and green school shirts pose and wave inside a bus with green seats",
            width: 1200,
            height: 1200,
          },
        },
      },
    },
    {
      id: "questions",
      title: "Asking us a question",
      description: "The second half of the same card, just above the question form.",
      fields: {
        heading: { type: "text", label: "Heading", default: "Asking us a question" },
        body: {
          type: "paragraphs",
          label: "Text",
          default:
            "If there is anything about fees or payments you would like to ask, please put it to us directly. Questions about money are normal ones, and we would rather you asked than wondered.\n\nYou can use the form below, or contact the school office using the details on our contact page, and we will get back to you.",
        },
      },
    },
    {
      id: "seo",
      title: "Browser tab and search results",
      description: "How the page is named in the browser tab and described by search engines.",
      fields: {
        title: {
          type: "text",
          label: "Page title",
          hint: "The school's name is added after it.",
          max: 70,
          default: "Make a Payment",
        },
        description: {
          type: "lines",
          links: false,
          label: "Description",
          hint: "One or two sentences; search engines show about 155 characters.",
          max: 300,
          default:
            "School fee payment details for {school} are given by the school office. Please contact us and we will talk you through them.",
        },
      },
    },
  ],
});
