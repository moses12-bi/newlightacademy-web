import { definePage } from "@/lib/content/schema";

/**
 * /school-calendar — src/app/(site)/school-calendar/page.tsx and the sections it
 * renders. Only the words are here: the dates are the national calendar, kept and
 * formatted in src/components/sections/school-calendar/CalendarMonths.tsx, and the
 * page fills them in between these words.
 */
export default definePage({
  id: "school-calendar",
  path: "/school-calendar",
  title: "School Calendar",
  sections: [
    {
      id: "hero",
      title: "Top of the page",
      description:
        "The heading and the sentence under it, which is also how search engines describe the page. Which sentence shows depends on the date; the school year (such as 2026/2027) and its first day come from the calendar and are put between the parts below.",
      fields: {
        heading: { type: "text", label: "Heading", default: "School Calendar" },
        currentStart: {
          type: "text",
          label: "During a school year: words before the year",
          default: "We follow the Rwanda national school calendar. These are the term and national examination dates for the",
        },
        currentEnd: { type: "text", label: "During a school year: words after the year", default: "school year." },
        awaitingStart: {
          type: "text",
          label: "After the last school year shown has ended: words before the year",
          hint: "Shown until the next school year's dates are added to the website.",
          default: "We follow the Rwanda national school calendar. The dates below are for",
        },
        awaitingEnd: {
          type: "text",
          label: "After the last school year shown has ended: words after the year",
          default:
            "; the calendar for the next school year is set by the Ministry of Education and will appear here once NESA publishes it.",
        },
        upcomingStart: {
          type: "text",
          label: "Before a school year begins: words before the year",
          default: "We follow the Rwanda national school calendar. The",
        },
        upcomingMiddle: {
          type: "text",
          label: "Before a school year begins: words between the year and its first day",
          default: "school year opens on",
        },
        upcomingEnd: {
          type: "text",
          label: "Before a school year begins: words after its first day",
          hint: "Usually just a full stop.",
          default: ".",
        },
        noCalendar: {
          type: "text",
          label: "With no school year shown",
          hint: "Only shown if the calendar has no school year at all.",
          default:
            "We follow the Rwanda national school calendar, set by the Ministry of Education and administered by NESA. Please ask the school office for the dates of the current term.",
        },
      },
    },
    {
      id: "terms",
      title: "Term dates",
      description:
        "The words in the four panels of dates. The dates themselves follow the national school calendar and are set in the website's code, which is also where a new school year is added.",
      fields: {
        term1: {
          type: "text",
          label: "Term 1: heading",
          hint: "The year is added after it: Term 1 · 2026.",
          default: "Term 1",
        },
        term1Begins: { type: "text", label: "Term 1: first day", default: "Term 1 begins" },
        term1Ends: { type: "text", label: "Term 1: last day", default: "Term 1 ends" },
        term1Holiday: { type: "text", label: "Term 1: the holiday after it", default: "End-of-year holiday" },
        term2: {
          type: "text",
          label: "Term 2: heading",
          hint: "The year is added after it: Term 2 · 2027.",
          default: "Term 2",
        },
        term2Begins: { type: "text", label: "Term 2: first day", default: "Term 2 begins" },
        term2Ends: { type: "text", label: "Term 2: last day", default: "Term 2 ends" },
        term2Holiday: { type: "text", label: "Term 2: the holiday after it", default: "April holiday" },
        kwibuka: {
          type: "text",
          label: "Kwibuka",
          hint: "Listed with the term or holiday it falls in.",
          default: "Kwibuka commemoration begins",
        },
        term3: {
          type: "text",
          label: "Term 3: heading",
          hint: "The year is added after it: Term 3 · 2027.",
          default: "Term 3",
        },
        term3Begins: { type: "text", label: "Term 3: first day", default: "Term 3 begins" },
        term3Ends: { type: "text", label: "Term 3: last day", default: "Term 3 ends" },
        term3Holiday: { type: "text", label: "Term 3: the holiday after it", default: "Long holiday" },
        exams: {
          type: "text",
          label: "Examinations: heading",
          hint: "The year is added after it: National examinations · 2027.",
          default: "National examinations",
        },
        practicalExams: { type: "text", label: "Examinations: practical examinations", default: "Practical examinations" },
        ple: {
          type: "text",
          label: "Examinations: Primary Leaving Examination",
          default: "Primary Leaving Examination (P6)",
        },
      },
    },
    {
      id: "visit",
      title: "Come over and look around",
      fields: {
        word: {
          type: "text",
          label: "Large word",
          hint: "The big handwritten word above the heading; the heading carries on from it.",
          default: "Come",
        },
        heading: { type: "text", label: "Heading", default: "over and look around." },
        body: {
          type: "lines",
          label: "Text",
          default:
            "The dates above are the national school calendar set by the Ministry of Education and administered by NESA, which we follow. A school still sets its own opening day and any additional dates of its own, so please confirm those with the school office. You are also very welcome to come and see {school} for yourself — the contact details are below.",
        },
        button: { type: "text", label: "Button text", hint: "The button opens the Schedule a Tour page.", default: "Schedule a tour" },
        or: { type: "text", label: "Word between the two buttons", default: "or" },
        apply: {
          type: "text",
          label: "Second button text",
          hint: "The button opens the How to Apply page.",
          default: "See how to apply",
        },
      },
    },
    {
      id: "contact",
      title: "Address, phone and email",
      description:
        "The row at the bottom of the page with the school's name, address, phone number and email. Those come from School details; here you can change the small labels above the phone number and email.",
      fields: {
        phone: { type: "text", label: "Label above the phone number", default: "Phone:" },
        email: { type: "text", label: "Label above the email address", default: "Email:" },
      },
    },
    {
      id: "seo",
      title: "Browser tab and search results",
      description:
        "How the page is named in the browser tab. Search engines describe the page with the sentence under its heading (Top of the page), which follows the calendar.",
      fields: {
        title: { type: "text", label: "Page title", hint: "The school's name is added after it.", max: 70, default: "School Calendar" },
      },
    },
  ],
});
