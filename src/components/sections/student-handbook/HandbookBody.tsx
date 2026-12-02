import { Paragraphs } from "@/components/content/text";
import Container from "@/components/ui/Container";
import ShapeDivider from "@/components/ui/ShapeDivider";
import studentHandbook from "@/content/pages/student-handbook";
import { pageContent } from "@/lib/server/page-content";

/* post-1093 #beafbf7 carried another school's handbook in full — its admission
   and immunisation rules, its sign-out and drop-off procedures, its local
   helpline numbers. None of that describes this school, and a handbook we wrote
   ourselves would be a set of rules parents could act on. Until the school gives
   us its own document, the page keeps one holding block in the same structure,
   so the real sections can simply be added in the portal
   (src/content/pages/student-handbook.ts, section `body`), one entry each.
   Elementor renders each heading as an uppercase h4; they are h3 here so the
   level after the card's h2 above is not skipped. */
export default function HandbookBody() {
  const { body } = pageContent(studentHandbook);
  return (
    <section className="handbook-body" id="read">
      <ShapeDivider position="top" className="w-wave--top" />

      <Container>
        {body.sections.map((section, index) => (
          <div className="handbook-body__block" key={index}>
            <h3>{section.heading}</h3>
            <Paragraphs text={section.body} />
          </div>
        ))}
      </Container>
    </section>
  );
}
