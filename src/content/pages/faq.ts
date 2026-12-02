import { definePage } from "@/lib/content/schema";

/** One question of a group: the accordion's heading and the answer it opens. */
const QUESTION_PARTS = [
  { key: "question", label: "Question", type: "text" },
  { key: "answer", label: "Answer", type: "lines" },
] as const;

const GROUP_HEADING_HINT = "Also its line in the table of contents.";

/**
 * /faq — src/app/(site)/faq/page.tsx and the sections it renders
 * (src/components/sections/faq/). Each group of questions is a section here;
 * its anchor, which the table of contents links to, and the order of the
 * groups stay in code (faqData.ts).
 *
 * The saved page carried another school's answers: US drop-off procedures,
 * cafeteria prices, uniform retailers, named commercial reading schemes and
 * immunisation rules. None of it is true of this school, so the wording below
 * is written from what the school itself publishes — nursery and primary, NESA
 * accreditation, the Rwanda national curriculum and the PLE — and every
 * question that could only be answered with a fact we do not hold (fees, term
 * dates, uniform, meals, transport, class sizes, medical arrangements) has
 * either been dropped or turned into an honest "ask the school" answer.
 *
 * The six groups and the four questions in each are the saved ones, so the
 * table of contents and the accordion keep their proportions.
 */
export default definePage({
  id: "faq",
  path: "/faq",
  title: "FAQ",
  sections: [
    {
      id: "hero",
      title: "Top of the page",
      fields: {
        heading: { type: "text", label: "Heading", default: "FAQ" },
        lead: {
          type: "lines",
          label: "Introduction",
          default:
            "Still wondering about something? Contact us and we’ll be happy to help. We would love to hear from you.",
        },
      },
    },
    {
      id: "contents",
      title: "Table of contents",
      fields: {
        heading: {
          type: "text",
          label: "Heading",
          hint: "Above the list of question groups.",
          default: "Table of Contents",
        },
      },
    },
    {
      id: "school",
      title: "About the school",
      fields: {
        heading: { type: "text", label: "Heading", hint: GROUP_HEADING_HINT, default: "About the school" },
        questions: {
          type: "items",
          label: "Questions",
          itemLabel: "Question",
          parts: QUESTION_PARTS,
          default: [
            {
              question: "What kind of school is this?",
              answer:
                "{school} is a private day school in Kigali offering nursery (pre-primary) and primary education. Children can join us in nursery and stay with us all the way through primary.",
            },
            {
              question: "Is the school accredited?",
              answer:
                "Yes. The school is accredited by NESA, Rwanda's National Examination and School Inspection Authority, for both pre-primary and primary education.",
            },
            {
              question: "Is this a Christian school?",
              answer:
                "Yes. {school} is a Christian school, and our crest carries the motto “{motto}”. Faith shapes the way we care for children and the way we ask them to treat one another, and families from across our community are welcome here.",
            },
            {
              question: "Where are you, and how do we find you?",
              answer:
                "We are in Kinyinya sector, Gasabo district, in Kigali. The nearest landmark most families know is the Kinyinya bus station. If you would like directions before you visit, contact us and we will help you find us.",
            },
          ],
        },
      },
    },
    {
      id: "nursery",
      title: "Nursery",
      fields: {
        heading: { type: "text", label: "Heading", hint: GROUP_HEADING_HINT, default: "Nursery" },
        questions: {
          type: "items",
          label: "Questions",
          itemLabel: "Question",
          parts: QUESTION_PARTS,
          default: [
            {
              question: "Which nursery classes do you offer?",
              answer:
                "Our nursery has three levels: Baby Class, Middle Class and Top Class. Children are usually around three to four years old in Baby Class, four to five in Middle Class and five to six in Top Class.",
            },
            {
              question: "Which class would my child join?",
              answer:
                "Most children join the class that matches their age, but no two children are the same. Talk to us about your child and we will agree together where they will settle best.",
            },
            {
              question: "What will my child be learning in nursery?",
              answer:
                "We encourage active learning, curiosity and the development of strong foundational skills, so that children grow in confidence and are ready for P1 when the time comes.",
            },
            {
              question: "How do you help a young child settle in?",
              answer:
                "Starting school is a big step for a small child, and for their parents. Tell us what your child enjoys, what worries them and what helps them feel safe, and we will do what we can to make those first days gentle ones.",
            },
          ],
        },
      },
    },
    {
      id: "primary",
      title: "Primary",
      fields: {
        heading: { type: "text", label: "Heading", hint: GROUP_HEADING_HINT, default: "Primary" },
        questions: {
          type: "items",
          label: "Questions",
          itemLabel: "Question",
          parts: QUESTION_PARTS,
          default: [
            {
              question: "Which primary classes do you offer?",
              answer:
                "We teach the full primary range, from P1 through to P6, so a child who joins us in nursery can complete their primary education with us.",
            },
            {
              question: "What curriculum do you follow?",
              answer:
                "We follow the Rwanda national curriculum. That gives your child the same foundation as pupils across the country, and it keeps the move to the next stage of their education straightforward.",
            },
            {
              question: "Do pupils sit the Primary Leaving Examination?",
              answer:
                "Yes. Pupils are prepared for the Primary Leaving Examination (PLE) at the end of P6, and we work alongside families through that year so that no one faces it alone.",
            },
            {
              question: "Can my child join partway through primary?",
              answer:
                "Children do move schools, and we are glad to talk about it. Contact us with your child's age and the class they are in now, and we will tell you honestly what is possible.",
            },
          ],
        },
      },
    },
    {
      id: "learning",
      title: "Learning and care",
      fields: {
        heading: { type: "text", label: "Heading", hint: GROUP_HEADING_HINT, default: "Learning and care" },
        questions: {
          type: "items",
          label: "Questions",
          itemLabel: "Question",
          parts: QUESTION_PARTS,
          default: [
            {
              question: "How do children learn here?",
              answer:
                "We encourage active learning, curiosity and the development of strong foundational skills. Children are asked to think, to try, to ask questions, and to keep going when something is hard.",
            },
            {
              question: "What do you mean when you say the school is inclusive?",
              answer:
                "We describe ourselves as an inclusive school, and we want to empower learners to have an inclusive education. Every child arrives with something different, so the honest answer is to talk to us about your own child before they start, and we will tell you plainly what we can offer.",
            },
            {
              question: "How do you look after a child's character and faith?",
              answer:
                "Our motto is “{motto}”, and it is more than decoration on a crest. We want children to leave us kind, honest and respectful of the people around them, as well as able to read, write and reason.",
            },
            {
              question: "How will I know how my child is getting on?",
              answer:
                "Parents should never have to guess. Speak to your child's teacher, or contact the school office, whenever you want to know how things are going — you do not need to wait to be asked.",
            },
          ],
        },
      },
    },
    {
      id: "admissions",
      title: "Admissions",
      fields: {
        heading: { type: "text", label: "Heading", hint: GROUP_HEADING_HINT, default: "Admissions" },
        questions: {
          type: "items",
          label: "Questions",
          itemLabel: "Question",
          parts: QUESTION_PARTS,
          default: [
            {
              question: "How do we apply for a place?",
              answer:
                "Start by getting in touch. Tell us your child's age and the class you have in mind, and we will talk you through what happens next. The How to Apply page sets out the steps.",
            },
            {
              question: "When can we apply?",
              answer:
                "Contact the school and we will tell you which places are open at the moment and when the next intake is. We would rather give you the current answer than publish one that goes out of date.",
            },
            {
              question: "Can we visit before we decide?",
              answer:
                "A school is best judged by walking around it. Contact the school office to ask about visiting, and they will tell you what is possible.",
            },
            {
              question: "What will you need to know about my child?",
              answer:
                "At this stage, very little: a way to reach you, your child's age, and the class you are thinking of. Anything else, we would rather ask you ourselves.",
            },
          ],
        },
      },
    },
    {
      id: "practical",
      title: "Practical questions",
      fields: {
        heading: { type: "text", label: "Heading", hint: GROUP_HEADING_HINT, default: "Practical questions" },
        questions: {
          type: "items",
          label: "Questions",
          itemLabel: "Question",
          parts: QUESTION_PARTS,
          default: [
            {
              question: "When does the school year start and finish?",
              answer:
                "These details are confirmed by the school office, and that is the only place to get them right. Please contact us and we will give you the current information before your child starts.",
            },
            {
              question: "Where do we find out about fees, uniform and the school day?",
              answer:
                "These can change from one year to the next, so we do not publish them here where they would quickly be out of date. Contact the school and we will give you the current arrangements in full.",
            },
            {
              question: "How do we get in touch?",
              answer:
                "Our phone number, email address and location are on the Location page. Whichever way is easiest for you is the right one.",
            },
            {
              question: "My question is not answered here. What now?",
              answer:
                "Ask us. No question about your own child is too small, and we would far rather answer it than leave you wondering.",
            },
          ],
        },
      },
    },
    {
      id: "seo",
      title: "Browser tab and search results",
      description: "How the page is named in the browser tab and described by search engines.",
      fields: {
        title: { type: "text", label: "Page title", hint: "The school's name is added after it.", max: 70, default: "FAQ" },
        description: {
          type: "lines",
          links: false,
          label: "Description",
          hint: "One or two sentences; search engines show about 155 characters.",
          max: 300,
          default:
            "Answers about {school} — the school itself, our nursery and primary classes, learning and care, admissions, and the practical questions parents ask first.",
        },
      },
    },
  ],
});
