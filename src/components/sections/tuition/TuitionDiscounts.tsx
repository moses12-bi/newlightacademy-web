import { inline } from "@/components/content/text";
import Container from "@/components/ui/Container";
import tuition from "@/content/pages/tuition";
import { pageContent } from "@/lib/server/page-content";

/**
 * "We are here to help you plan ahead" — post-1066 #0a9aad3.
 *
 * The sentence is split across two Elementor columns: the word "We" set in the
 * theme's Sensei face at 200px (150px tablet, 80px phone), then the h2 that
 * finishes it. The word stays real text so the sentence still reads in order.
 * The words are editable in the portal (src/content/pages/tuition.ts, section
 * `help`).
 */
export default function TuitionDiscounts() {
  const { help } = pageContent(tuition);
  return (
    <section className="tui-discounts" aria-labelledby="tuition-discounts">
      <Container>
        <div className="tui-discounts__well adm-row">
          <div className="tui-discounts__word">
            <p
              className="adm-bigword"
              data-fx='{"scale":{"speed":2,"direction":"in-out","range":{"start":0,"end":40}}}'
              data-fx-devices="desktop,tablet"
            >
              {help.word}
            </p>
          </div>

          <div className="tui-discounts__copy adm-copy">
            <h2 id="tuition-discounts">{help.heading}</h2>
            <p className="mt-5">{inline(help.body)}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
