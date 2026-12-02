import heroFiles from "@/components/sections/hero-video.json";
import { definePage } from "@/lib/content/schema";
import { schoolVideo, site } from "@/lib/site";

/** / — src/app/(site)/page.tsx and the tabs it renders (src/components/sections/HomeExperience.tsx). */
export default definePage({
  id: "home",
  path: "/",
  title: "Home page",
  sections: [
    {
      id: "hero",
      title: "Top of the page",
      description: "The video at the top of the page, and the words and the button over it.",
      fields: {
        video: {
          type: "video",
          label: "Background video",
          hint: "Plays silently behind the words, on a loop; visitors can pause it. Film it with the phone held sideways, 10 to 30 seconds long, in HD rather than 4K: the file can be at most 40 MB. The page crops it to fit, phones show a square from its middle, and its sound is removed when it is uploaded.",
          default: { preview: heroFiles.wide.h264.src, width: 1280, height: 466 },
        },
        before: { type: "text", label: "Line above the large word", default: "The Home of" },
        word: { type: "text", label: "Large word", hint: "The big word between the two lines.", default: "Happiness" },
        after: { type: "text", label: "Line below the large word", default: "for Your Children" },
        button: { type: "text", label: "Button text", hint: "The button opens the About page.", default: "Explore Our School" },
      },
    },
    {
      id: "passion",
      title: "We are a nursery and primary school",
      description:
        "The big “We”, the heading, the introduction and the four tabs, which take turns showing their photo and text.",
      fields: {
        word: { type: "text", label: "Large word", hint: "The big handwritten word in front of the heading.", default: "We" },
        heading: { type: "text", label: "Heading", default: "are a nursery and primary school, and children are our passion." },
        intro: {
          type: "lines",
          label: "Introduction",
          default:
            "{school} is a Christian day school in Kinyinya, Kigali, offering nursery and primary education under the Rwanda national curriculum. We are an inclusive school, and we know every child by name — encouraging each one to learn, grow, discover and build strong character.",
        },
        /* The original photos' descriptions say only what is visibly in each photo.
           The first and third are the school's November 2026 photographs, cropped
           for this panel by scripts/process-slots.cjs. */
        features: {
          type: "items",
          label: "Tabs",
          hint: "The page shows one tab's photo and text at a time, and moves on to the next every few seconds.",
          itemLabel: "Tab",
          fixed: true,
          parts: [
            { key: "title", label: "Title", type: "text" },
            { key: "text", label: "Text", type: "lines" },
            { key: "photo", label: "Photo", type: "image" },
          ],
          default: [
            {
              title: "A Caring Environment",
              text: "Children are welcomed warmly, known by name and encouraged to settle in happily from their very first day.",
              photo: {
                src: "/images/school/smiling-teacher-at-the-swings.webp",
                alt: "A smiling teacher in a white coat stands behind a boy on a swing, while a boy in a yellow shirt watches and other children play nearby",
                width: 1300,
                height: 800,
              },
            },
            {
              title: "Christian Values",
              text: "Our crest carries the motto “{motto}”. Faith, kindness and good character shape the way we treat one another.",
              photo: {
                src: "/images/school/nursery-graduation-gowns.jpg",
                alt: "Nursery pupils in blue and gold graduation gowns and caps",
                width: 1300,
                height: 800,
              },
            },
            {
              title: "National Curriculum",
              text: "We follow the Rwanda national curriculum from Baby Class through P6, preparing pupils for the Primary Leaving Examination.",
              photo: {
                src: "/images/school/laptop-lesson-two-teachers.webp",
                alt: "Pupils in yellow, green and red shirts work at laptops on wooden desks, while one teacher in a white coat watches and another bends to help a pupil",
                width: 1300,
                height: 800,
              },
            },
            {
              title: "An Inclusive School",
              text: "We are accredited by NESA, and we work to give every learner an inclusive education in which each child can take part.",
              photo: {
                src: "/images/school/primary-pupils-group.jpg",
                alt: "Primary pupils in uniform standing together outdoors",
                width: 1300,
                height: 800,
              },
            },
          ],
        },
        pause: {
          type: "text",
          label: "Pause button text",
          hint: "The underlined button under the tabs: it stops them moving on by themselves.",
          default: "Pause the slideshow",
        },
        play: {
          type: "text",
          label: "Play button text",
          hint: "The same button once it has been pressed: it starts the tabs moving again.",
          default: "Play the slideshow",
        },
      },
    },
    {
      id: "classes",
      title: "Ages: the four classes",
      description: "The four class cards. Each card opens that class on the Programs page.",
      fields: {
        word: { type: "text", label: "Large word", hint: "The big handwritten word in front of the heading.", default: "Ages" },
        heading: { type: "text", label: "Heading", default: "we meet children where they are." },
        cards: {
          type: "items",
          label: "Classes",
          hint: "Youngest first: Baby Class, Middle Class, Top Class, Primary. Each card opens that class on the Programs page. The photos sit above the class names, so they need no description.",
          itemLabel: "Class",
          fixed: true,
          parts: [
            { key: "title", label: "Class name", type: "text" },
            { key: "photo", label: "Photo", type: "image", decorative: true },
            { key: "text", label: "Text", type: "text" },
            { key: "ages", label: "Ages", type: "text" },
          ],
          default: [
            {
              title: "Baby Class",
              photo: { src: "/images/school/girl-with-a-green-crayon.webp", alt: "", width: 299, height: 230 },
              text: "Our youngest children settle in gently, learning to play, to share and to explore with confidence.",
              ages: "Ages 3–4 years",
            },
            {
              title: "Middle Class",
              photo: { src: "/images/school/lesson-with-paper-mouths.webp", alt: "", width: 299, height: 230 },
              text: "Children grow in language, curiosity and early number sense through guided play.",
              ages: "Ages 4–5 years",
            },
            {
              title: "Top Class",
              photo: { src: "/images/school/nursery-pupils-outdoors.jpg", alt: "", width: 299, height: 230 },
              text: "Children prepare for Primary 1 with early reading, writing and counting.",
              ages: "Ages 5–6 years",
            },
            {
              title: "Primary",
              photo: { src: "/images/school/pupils-queue-for-the-minibus.webp", alt: "", width: 299, height: 230 },
              text: "Pupils follow the Rwanda national curriculum and work towards the Primary Leaving Examination.",
              ages: "P1 to P6",
            },
          ],
        },
      },
    },
    {
      id: "tour",
      title: "Come over and look around",
      fields: {
        word: { type: "text", label: "Large word", hint: "The big handwritten word in front of the heading.", default: "Come" },
        heading: { type: "text", label: "Heading", default: "over and look around." },
        body: {
          type: "lines",
          label: "Text",
          default:
            "We would be glad to welcome you and to show you where your child would learn and play. If you have any questions, please get in touch with the school office.",
        },
        button: { type: "text", label: "Button text", hint: "The button opens the Schedule a Tour page.", default: "Schedule a Visit" },
        or: { type: "text", label: "Word between the button and the link", default: "or" },
        link: { type: "text", label: "Link text", hint: "The link opens the How to Apply page.", default: "See How to Apply" },
      },
    },
    {
      id: "contact",
      title: "Address, phone and email",
      description:
        "The coloured band with the school's address, phone number and email. Those come from School details; here you can change the small labels above them.",
      fields: {
        findUs: { type: "text", label: "Label above the directions", default: "Find us at:" },
        phone: { type: "text", label: "Label above the phone number", default: "Phone:" },
        email: { type: "text", label: "Label above the email address", default: "Email:" },
      },
    },
    {
      id: "news",
      title: "News",
      description: "Three cards and a button, all of which open the Blog page.",
      fields: {
        word: { type: "text", label: "Large word", hint: "The big handwritten word above the cards.", default: "News" },
        cards: {
          type: "items",
          label: "Cards",
          hint: "Each card opens the Blog page. The photos sit above the titles, so they need no description.",
          itemLabel: "Card",
          fixed: true,
          parts: [
            { key: "tag", label: "Topic", type: "text" },
            { key: "title", label: "Title", type: "text" },
            { key: "photo", label: "Photo", type: "image", decorative: true },
          ],
          default: [
            {
              tag: "Learning",
              title: "Why play matters so much in the early years",
              photo: { src: "/images/school/role-play-activity-table.jpg", alt: "", width: 400, height: 200 },
            },
            {
              tag: "Parents",
              title: "Helping your child settle happily into a new class",
              photo: { src: "/images/school/brass-band.jpg", alt: "", width: 400, height: 200 },
            },
            {
              tag: "Reading",
              title: "Simple ways to read together with your child at home",
              photo: { src: "/images/school/pupils-with-certificates.jpg", alt: "", width: 400, height: 200 },
            },
          ],
        },
        button: { type: "text", label: "Button text", hint: "The button opens the Blog page.", default: "View all" },
      },
    },
    {
      id: "happy",
      title: "Happy children",
      description: "The school film in its TV frame, and the words beside it.",
      fields: {
        film: {
          type: "youtube",
          label: "Film",
          hint: "The film that plays in the TV when a visitor presses play. To change it, paste the film's YouTube link (on YouTube: Share, then Copy). Change the cover photo below too, so the TV shows the new film's picture.",
          default: { id: schoolVideo.id, title: schoolVideo.title },
        },
        word: { type: "text", label: "Large word", hint: "The big handwritten word in front of the heading.", default: "Happy" },
        heading: {
          type: "lines",
          label: "Heading",
          hint: "A new line in the box starts a new line on the page.",
          default: "children. That is what we\nhope for every child.",
        },
        body: {
          type: "lines",
          label: "Text",
          default:
            "Learning begins early, and it begins with feeling safe and cared for. That is the work we set ourselves at {school}: curiosity, kindness and steady progress, day after day.",
        },
        button: { type: "text", label: "Button text", hint: "The button opens the About page.", default: "More About Our School" },
        poster: {
          type: "image",
          label: "Film cover photo",
          hint: "Shown over the school film until someone presses play. The play button already names the film, so it needs no description.",
          decorative: true,
          shape: "16 / 9",
          default: { src: "/images/school/graduation-assembly.jpg", alt: "", width: 575, height: 324 },
        },
      },
    },
    {
      id: "cta",
      title: "Three boxes at the bottom",
      description: "Any Questions?, See it Yourself! and Ready to Join?: the coloured boxes above the footer.",
      fields: {
        boxes: {
          type: "items",
          label: "Boxes",
          hint: "In this order they open the FAQ, Schedule a Tour and How to Apply pages.",
          itemLabel: "Box",
          fixed: true,
          parts: [
            { key: "title", label: "Heading", type: "text" },
            { key: "text", label: "Line below the heading", type: "text" },
          ],
          default: [
            { title: "Any Questions?", text: "Make an Enquiry" },
            { title: "See it Yourself!", text: "Book a visit" },
            { title: "Ready to Join?", text: "How to apply" },
          ],
        },
      },
    },
    {
      id: "seo",
      title: "Browser tab and search results",
      description: "How the page is named in the browser tab and described by search engines.",
      fields: {
        title: { type: "text", label: "Page title", hint: "The school's name is added after it.", max: 70, default: "Welcome" },
        description: {
          type: "lines",
          links: false,
          label: "Description",
          hint: `Search engines show it after the school's tagline, “${site.tagline}.” One or two sentences; about 155 characters show in all.`,
          max: 300,
          default:
            "{school} is a nursery and primary day school in Kinyinya, Kigali, where children are encouraged to learn, grow, discover and build strong character.",
        },
      },
    },
  ],
});
