import { definePage } from "@/lib/content/schema";
import { schoolVideo } from "@/lib/site";

/** /programs — src/app/(site)/programs/page.tsx and the sections it renders (src/components/programs/). */
export default definePage({
  id: "programs",
  path: "/programs",
  title: "Programs",
  sections: [
    {
      id: "hero",
      title: "Top of the page",
      description: "The title over the two photos that take turns at the top of the page.",
      fields: {
        before: { type: "text", label: "Line above the heading", default: "Choose from our" },
        heading: { type: "text", label: "Heading", default: "Programs" },
        after: { type: "text", label: "Line below the heading", default: "nursery to P6" },
        photo1: {
          type: "image",
          label: "First photo",
          hint: "Fills the top of the page behind the title, taking turns with the second photo. A photo of any shape works: the page crops it around the point you click, and on a phone only a narrow upright strip of it shows. It is decoration, so it needs no description.",
          decorative: true,
          default: { src: "/images/programs/hero-1.webp", alt: "", width: 1440, height: 548 },
        },
        photo2: {
          type: "image",
          label: "Second photo",
          hint: "Fills the top of the page behind the title, taking turns with the first photo. A photo of any shape works: the page crops it around the point you click, and on a phone only a narrow upright strip of it shows. It is decoration, so it needs no description.",
          decorative: true,
          default: { src: "/images/programs/hero-2.webp", alt: "", width: 1440, height: 548 },
        },
      },
    },
    {
      id: "promise",
      title: "Our promise to families",
      fields: {
        word: { type: "text", label: "Large word", hint: "The big handwritten word in front of the heading.", default: "Our" },
        heading: { type: "text", label: "Heading", default: "promise to families." },
        body: {
          type: "lines",
          label: "Text",
          default:
            "At {school}, we know childhood is a short and precious season. We believe it is our responsibility to give children a school that is safe, orderly and kind: classrooms where they are known by name, lessons that follow the Rwanda national curriculum, and teachers who care about who a child is becoming as well as what they can do.",
        },
        button: { type: "text", label: "Button text", hint: "The button opens the Location page.", default: "Find us" },
      },
    },
    {
      id: "video",
      title: "Film",
      description: "The green band with a play button, below the opening words: pressing the button plays the film.",
      fields: {
        film: {
          type: "youtube",
          label: "Film",
          hint: "To change it, paste the film's YouTube link (on YouTube: Share, then Copy).",
          default: { id: schoolVideo.id, title: schoolVideo.title },
        },
      },
    },
    {
      id: "difference",
      title: "The school's difference",
      description: "The big “The”, the heading with the school's name, the text and the three cards that turn over.",
      fields: {
        word: { type: "text", label: "Large word", hint: "The big handwritten word in front of the heading.", default: "The" },
        heading: { type: "text", label: "Heading", default: "{school} difference" },
        body: {
          type: "lines",
          label: "Text",
          default:
            "We are a Christian day school in Kinyinya, accredited by NESA for pre-primary and primary education. What we offer is simple, and we try to do it well: careful teaching that follows the national curriculum, a school where children feel safe and known, and an open door to the families who trust us with their children.",
        },
        cards: {
          type: "items",
          label: "Cards",
          hint: "Each card turns over to show its button. The buttons open the Tuition, Teachers and Admissions pages, in that order.",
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
              title: "A Welcome for Every Family",
              text: "An inclusive school, where questions about a child’s progress or settling in are always welcome.",
              button: "Learn more",
            },
            {
              title: "Teachers Who Know Your Child",
              text: "Teachers who take time with every child, so that no pupil in the class is a stranger to them.",
              button: "Learn more",
            },
            {
              title: "A Clear Path Through School",
              text: "The Rwanda national curriculum from Baby Class to P6, taught so that children learn not only to remember, but to think for themselves.",
              button: "Learn more",
            },
          ],
        },
      },
    },
    {
      id: "ages",
      title: "Ages: the four classes",
      description: "The class cards. Their photos also show on the Careers page.",
      fields: {
        word: { type: "text", label: "Large word", hint: "The big handwritten word in front of the heading.", default: "Ages" },
        heading: { type: "text", label: "Heading", default: "we meet children where they are." },
        cards: {
          type: "items",
          label: "Classes",
          hint: "Youngest first. Each photo also shows on that class's card on the Careers page; the name and line on those cards are changed on the Careers page.",
          itemLabel: "Class",
          fixed: true,
          parts: [
            { key: "title", label: "Class name", type: "text" },
            { key: "photo", label: "Photo", type: "image" },
            { key: "text", label: "Text", type: "lines" },
            { key: "ages", label: "Ages", type: "text" },
          ],
          default: [
            {
              title: "Baby Class",
              photo: {
                src: "/images/programs/boy-colouring-in.webp",
                alt: "A small boy in a green cardigan colours a picture with a blue crayon, with other children around him",
                width: 1300,
                height: 800,
              },
              text: "A gentle first year of school, where children learn to play, share and listen together.",
              ages: "Ages 3-4",
            },
            {
              title: "Middle Class",
              photo: {
                src: "/images/programs/middle-class.webp",
                alt: "Young children riding a playground roundabout in front of a slide",
                width: 1300,
                height: 800,
              },
              text: "Children grow more independent, with early letters, numbers, song and story.",
              ages: "Ages 4-5",
            },
            {
              title: "Top Class",
              photo: {
                src: "/images/programs/top-class.webp",
                alt: "Children at wooden desks raising their hands while their teacher stands at the front of the class",
                width: 1300,
                height: 800,
              },
              text: "The last nursery year, preparing children for the step up into P1.",
              ages: "Ages 5-6",
            },
            {
              title: "Primary School",
              photo: {
                src: "/images/programs/primary-school.webp",
                alt: "Pupils working at laptops on wooden desks while two teachers in white coats look on",
                width: 1300,
                height: 800,
              },
              text: "Six years following the Rwanda national curriculum, up to the Primary Leaving Examination.",
              ages: "P1 - P6",
            },
          ],
        },
      },
    },
    {
      id: "tuition",
      title: "Investing in your child's future",
      fields: {
        heading: { type: "text", label: "Heading", default: "Investing in your child's future." },
        body: {
          type: "lines",
          label: "Text",
          default:
            "School fees are a real commitment for any family, and we would rather talk them through with you than print a figure here that may be out of date. Please contact the school office for current fees, what they cover and how to apply, and we will give you a clear and complete answer.",
        },
        photo: {
          type: "image",
          label: "Photo",
          default: {
            src: "/images/programs/tuition.webp",
            alt: "Pupils gathered round an outdoor court as a player reaches up for the ball",
            width: 1400,
            height: 644,
          },
        },
      },
    },
    {
      id: "safety",
      title: "Health and safety",
      fields: {
        heading: { type: "text", label: "Heading", default: "Health and safety" },
        body: {
          type: "paragraphs",
          label: "Text",
          default:
            "At {school}, your child’s wellbeing comes before everything else. We are accredited by NESA for pre-primary and primary education, and we take the responsibility of caring for other people’s children seriously.\n\nWhat matters to us:",
        },
        points: {
          type: "list",
          label: "Points",
          default: [
            "The wellbeing of every child put first, in the classroom and at play",
            "A calm and orderly school, where children know that they are cared for",
            "Kindness and respect expected of everyone, so that children feel safe with one another",
            "Families who can feel confident about the whole of their child’s day",
            "Questions about your child’s health, care or safety always welcome at the school office",
          ],
        },
        photo: {
          type: "image",
          label: "Photo",
          default: {
            src: "/images/programs/safety-swings.webp",
            alt: "A laughing boy in a green shirt rides a yellow swing while other young children play around him and a teacher in a white coat walks towards them",
            width: 1040,
            height: 832,
          },
        },
      },
    },
    {
      id: "seo",
      title: "Browser tab and search results",
      description: "How the page is named in the browser tab and described by search engines.",
      fields: {
        title: { type: "text", label: "Page title", hint: "The school's name is added after it.", max: 70, default: "Programs" },
        description: {
          type: "lines",
          links: false,
          label: "Description",
          hint: "One or two sentences; search engines show about 155 characters.",
          max: 300,
          default:
            "Nursery and primary education at {school}: Baby Class, Middle Class and Top Class, then P1 to P6 following the Rwanda national curriculum, at a Christian day school in Kinyinya, Kigali.",
        },
      },
    },
  ],
});
