import { inline } from "@/components/content/text";
import Accordion from "@/components/ui/Accordion";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import ShapeDivider from "@/components/ui/ShapeDivider";
import locationPage from "@/content/pages/location";
import { pageContent } from "@/lib/server/page-content";

/**
 * The accordion ids of the questions, in order (they tie each header to its
 * panel). A question added in the portal beyond these is numbered instead.
 */
const QUESTION_IDS = ["classes", "start-date", "nursery", "staff", "photos"];

/**
 * The frequently-asked-questions band (post-1074 #69cb625): a cream section with
 * the mountain illustration in the bottom-left corner, wavy edges top and
 * bottom, the five-question accordion and the link through to the full FAQ.
 * The questions, answers and button text are editable in the portal
 * (src/content/pages/location.ts, section `faq`).
 */
export default function LocationFaq() {
  const { faq } = pageContent(locationPage);
  const items = faq.questions.map((entry, index) => ({
    id: QUESTION_IDS[index] ?? `question-${index + 1}`,
    title: entry.question,
    content: <p>{inline(entry.answer)}</p>,
  }));

  return (
    <section className="location-faq">
      <ShapeDivider position="top" />
      <ShapeDivider position="bottom" />

      <Container>
        {/* The saved accordion opens with every panel closed (aria-expanded="false"
            on all five triggers), so no `defaultOpenId` is passed. */}
        <div className="location-faq__list">
          <Accordion items={items} headingLevel="h3" />
        </div>
        <Button href="/faq" variant="outline">
          {faq.button}
        </Button>
      </Container>
    </section>
  );
}
