import { definePage } from "@/lib/content/schema";

/**
 * /our-teachers — src/app/(site)/our-teachers/page.tsx and the sections it
 * renders. Each teacher's card and portrait is not here: staff manage those in
 * the portal's Staff section.
 */
export default definePage({
  id: "our-teachers",
  path: "/our-teachers",
  title: "Our Teachers",
  sections: [
    {
      id: "hero",
      title: "Top of the page",
      fields: {
        heading: { type: "text", label: "Heading", default: "Teachers" },
        lead: {
          type: "lines",
          label: "Introduction",
          default: "The teachers who welcome, teach and care for the children here every day.",
        },
      },
    },
    {
      id: "founder",
      title: "Our Founder",
      fields: {
        photo: {
          type: "image",
          label: "Photo",
          default: {
            src: "/images/staff/director.webp",
            alt: "The Founder and Managing Director of {school}",
            width: 700,
            height: 875,
          },
        },
        heading: { type: "text", label: "Heading", default: "Our Founder" },
        role: { type: "text", label: "Role", hint: "The line under the heading.", default: "Founder & Managing Director" },
        intro: {
          type: "lines",
          label: "Introduction",
          default:
            "Our Founder established {school} and leads it as Managing Director, working alongside the Head Teacher and the teaching team, and is glad to meet families who are thinking of joining us.",
        },
        story: {
          type: "lines",
          label: "Text",
          default:
            "From Baby Class through to P6, we want every classroom to be a place where a child is known by name, encouraged to try, and given the time to understand.",
        },
        signOff: {
          type: "text",
          label: "Closing line",
          hint: "Shown in italics under the text, on computers and tablets only.",
          default: "Founder & Managing Director, {school}",
        },
      },
    },
    {
      id: "team",
      title: "Our teaching team",
      description:
        "The heading and the photo of the whole team. Each teacher's own card and portrait, below the photo, is changed in Staff.",
      fields: {
        display: {
          type: "text",
          label: "Large word",
          hint: "Shown in large letters above the heading; together they read “Our teachers are patient and known to every child.”",
          default: "Our",
        },
        heading: { type: "text", label: "Heading", default: "teachers are patient and known to every child." },
        photo: {
          type: "image",
          label: "Team photo",
          default: {
            src: "/images/staff/team-group.webp",
            alt: "The New Light Academy teaching staff together in white coats on the school lawn",
            width: 1800,
            height: 787,
          },
        },
        caption: { type: "text", label: "Caption", hint: "The line under the team photo.", default: "Our teaching team" },
      },
    },
    {
      id: "closing",
      title: "Teachers know every child by name",
      description: "The last section of the page, above the footer.",
      fields: {
        display: {
          type: "text",
          label: "Large words",
          hint: "Shown in large letters above the heading.",
          default: "{school}",
        },
        heading: { type: "text", label: "Heading", default: "teachers know every child by name." },
        body: {
          type: "paragraphs",
          label: "Text",
          default:
            "Our nursery and primary teachers teach the Rwanda national curriculum, and they take time with the children in front of them.\n\nChildren learn best when they feel settled and known, and we are always glad to hear from families at home. We are a Christian school and an inclusive one: every child is welcome here, and every child is encouraged to grow in confidence, character and faith.",
        },
        button: { type: "text", label: "Button text", hint: "The button opens the About page.", default: "Learn more" },
      },
    },
    {
      id: "seo",
      title: "Browser tab and search results",
      description: "How the page is named in the browser tab and described by search engines.",
      fields: {
        title: { type: "text", label: "Page title", hint: "The school's name is added after it.", max: 70, default: "Teachers" },
        description: {
          type: "lines",
          links: false,
          label: "Description",
          hint: "One or two sentences; search engines show about 155 characters.",
          max: 300,
          default:
            "The teachers who welcome, teach and care for the children at {school}, our Christian nursery and primary day school in Kinyinya, Kigali.",
        },
      },
    },
  ],
});
