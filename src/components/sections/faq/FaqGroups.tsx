import { inline } from "@/components/content/text";
import Accordion from "@/components/ui/Accordion";
import Container from "@/components/ui/Container";
import FaqTableOfContents from "@/components/sections/faq/FaqTableOfContents";
import { FAQ_GROUPS } from "@/components/sections/faq/faqData";
import faq from "@/content/pages/faq";
import { pageContent } from "@/lib/server/page-content";

/**
 * post-1068 #695dd28: the table of contents in a narrow sticky left column
 * (27.46%) and the six accordion groups on the right (72.205%), stacking on
 * phones.
 *
 * Each group heading carries the id the table of contents links to. The saved
 * headings are `h3` under the page `h1`; they are rendered one level up so the
 * outline has no gap, with the original 26px scale pinned in the stylesheet.
 * The accordion's own question headings then sit at `h3` beneath them.
 *
 * The words are editable in the portal (src/content/pages/faq.ts); the groups'
 * order and anchors stay in faqData.ts.
 */
export default function FaqGroups() {
  const content = pageContent(faq);
  const groups = FAQ_GROUPS.map(({ id, section }) => ({ id, ...content[section] }));
  const tocItems = groups.map((group) => ({ id: group.id, title: group.heading }));

  return (
    <section className="faq-body">
      <Container>
        <div className="adm-row">
          <div className="faq-toc-col">
            <FaqTableOfContents heading={content.contents.heading} items={tocItems} />
          </div>

          <div className="faq-groups">
            {groups.map((group) => (
              <div className="faq-group" key={group.id}>
                <h2 id={group.id} className="faq-group__heading adm-h3-scale">
                  {group.heading}
                </h2>
                <Accordion
                  headingLevel="h3"
                  items={group.questions.map((entry, index) => ({
                    id: `${group.id}-${index + 1}`,
                    title: entry.question,
                    content: <p>{inline(entry.answer)}</p>,
                  }))}
                />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
