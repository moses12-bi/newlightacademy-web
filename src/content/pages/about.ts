import { definePage } from "@/lib/content/schema";
import { schoolVideo } from "@/lib/site";

/** /about — src/app/(site)/about/page.tsx and the sections it renders. */
export default definePage({
  id: "about",
  path: "/about",
  title: "About",
  sections: [
    {
      id: "hero",
      title: "Top of the page",
      fields: {
        heading: { type: "text", label: "Heading", default: "About" },
        lead: {
          type: "lines",
          label: "Introduction",
          default:
            "Get to know {school}: a Christian nursery and primary day school in Kinyinya, Kigali, where every child is known by name, cared for and encouraged to learn.",
        },
      },
    },
    {
      id: "history",
      title: "What we stand for",
      description: "The school film, and the section beside it.",
      fields: {
        film: {
          type: "youtube",
          label: "Film",
          hint: "The film that plays in the frame when a visitor presses play. To change it, paste the film's YouTube link (on YouTube: Share, then Copy). Change the cover photo too, so the frame shows the new film's picture.",
          default: { id: schoolVideo.id, title: schoolVideo.title },
        },
        heading: { type: "text", label: "Heading", default: "What we stand for" },
        body: {
          type: "lines",
          label: "Text",
          default:
            "{school} is a Christian nursery and primary day school in Kinyinya, Gasabo. Our motto is “{motto}”, and it shapes the way we teach: children are known by name, guided with patience and encouraged to be kind, honest and curious. We are an inclusive school, accredited by NESA, and we follow the Rwanda national curriculum from the nursery classes through to P6, so that every pupil is ready for the Primary Leaving Examination and for the years that come after it.",
        },
        points: {
          type: "list",
          label: "Points",
          default: [
            "Nursery and primary in one school, from Baby Class through to P6",
            "A Christian school, guided by the motto “{motto}”",
            "One child, one family, one step at a time",
          ],
        },
        button: { type: "text", label: "Button text", hint: "The button opens the Teachers page.", default: "Learn more" },
        poster: {
          type: "image",
          label: "Film cover photo",
          hint: "Shown over the school film until someone presses play. The play button already names the film, so it needs no description.",
          decorative: true,
          shape: "16 / 9",
          default: { src: "/images/school/campus-courtyard.jpg", alt: "", width: 1800, height: 1200 },
        },
      },
    },
    {
      id: "graduates",
      title: "Our graduates",
      fields: {
        heading: { type: "text", label: "Heading", default: "Our graduates" },
        body: {
          type: "paragraphs",
          label: "Text",
          default:
            "Children leave us curious, confident and ready for the next step in their learning, whether that step is moving up from Top Class into P1 or finishing P6 and going on to secondary school. We follow the Rwanda national curriculum and prepare every pupil for the Primary Leaving Examination at the end of P6.\n\nAlongside their lessons, children grow in character. We encourage active learning, curiosity and the development of strong foundational skills in reading, writing and numeracy, and we give the same attention to the habits that carry a child further: listening well, working with others, asking questions and finishing what they start.",
        },
        button: { type: "text", label: "Button text", hint: "The button opens the Careers page.", default: "Learn more" },
        photo: {
          type: "image",
          label: "Photo",
          default: {
            src: "/images/school/graduates.webp",
            alt: "Pupils in red graduation gowns and caps standing together in front of the school building",
            width: 1600,
            height: 1040,
          },
        },
      },
    },
    {
      id: "community",
      title: "Our community",
      fields: {
        heading: { type: "text", label: "Heading", default: "Our community" },
        body: {
          type: "paragraphs",
          label: "Text",
          default:
            "{school} is in Kinyinya, a short walk from the Kinyinya bus station, so the school is easy to reach for drop-off, for pick-up or for a visit. Being close by is part of what makes a school feel like one community: parents, teachers and children who know one another.\n\nIn the classroom we encourage active learning, curiosity and the development of strong foundational skills, with practical activities suited to the age of each class. Beside reading, writing and numeracy we give the same attention to how children treat one another, because kindness, respect and confidence are what make a classroom a good place to learn.",
        },
        facebook: {
          type: "text",
          label: "Facebook button text",
          hint: "The button only shows once a Facebook page is set in School details.",
          default: "Facebook",
        },
        photo: {
          type: "image",
          label: "Photo",
          default: {
            src: "/images/school/campus-and-court.webp",
            alt: "Colourful two-storey school buildings and landscaped gardens, with pupils gathered on an outdoor court under the trees",
            width: 1600,
            height: 1040,
          },
        },
      },
    },
    {
      id: "safety",
      title: "Health & Safety",
      fields: {
        heading: { type: "text", label: "Heading", default: "Health & Safety" },
        body: {
          type: "paragraphs",
          label: "Text",
          default:
            "Your child’s health and safety come first. We want every child to feel settled and cared for while they are with us, in classrooms that are calm and well kept.\n\nWe are accredited by NESA, Rwanda’s National Examination and School Inspection Authority, for pre-primary and primary education, and we work to the standards that accreditation asks of us. If you would like to know more about how we look after children during the school day, please speak to the school office.\n\nWhat that care means to us:",
        },
        points: {
          type: "list",
          label: "Points",
          default: [
            "Calm, well kept classrooms where children can settle and concentrate",
            "Attentive care, so that no child goes unnoticed",
            "An open door for parents with questions about their child’s wellbeing",
          ],
        },
        button: { type: "text", label: "Button text", hint: "The button opens the Programs page.", default: "Learn more" },
        photo: {
          type: "image",
          label: "Photo",
          default: {
            src: "/images/school/nursery-classroom-help.webp",
            alt: "Nursery children sit on colourful plastic chairs in a classroom decorated with word and picture cards, while a teacher in a white coat bends to help a child",
            width: 1400,
            height: 1120,
          },
        },
      },
    },
    {
      id: "seo",
      title: "Browser tab and search results",
      description: "How the page is named in the browser tab and described by search engines.",
      fields: {
        title: { type: "text", label: "Page title", hint: "The school's name is added after it.", max: 70, default: "About" },
        description: {
          type: "lines",
          links: false,
          label: "Description",
          hint: "One or two sentences; search engines show about 155 characters.",
          max: 300,
          default:
            "A Christian nursery and primary day school in Kinyinya, Gasabo. Meet {school}: what we believe, how we care for children and how we prepare them for primary school and for the PLE.",
        },
      },
    },
  ],
});
