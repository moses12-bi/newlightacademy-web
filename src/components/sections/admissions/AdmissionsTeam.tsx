import { inline } from "@/components/content/text";
import Container from "@/components/ui/Container";
import admissions from "@/content/pages/admissions";
import { pageContent } from "@/lib/server/page-content";

/**
 * "Our school would love to learn about you and your family." — post-2461
 * #5b7598b.
 *
 * The word "Our" is a separate heading widget set in the theme's Sensei face at
 * 240px (131px tablet, 80px phone); the sentence it opens continues in the h2
 * beneath it, so the word is kept as real text and read in order rather than
 * hidden. Elementor scales it slightly on scroll, which `data-fx` reproduces.
 *
 * The words are editable in the portal (src/content/pages/admissions.ts,
 * section `family`).
 */
export default function AdmissionsTeam() {
  const { family } = pageContent(admissions);
  return (
    <section className="adm-team" aria-labelledby="admissions-team">
      <Container>
        <p
          className="adm-bigword"
          data-fx='{"scale":{"speed":2,"direction":"in-out","range":{"start":0,"end":30}}}'
          data-fx-devices="desktop"
        >
          {family.word}
        </p>

        <div className="adm-team__heading">
          <h2 id="admissions-team">{family.heading}</h2>
        </div>

        <div className="adm-team__copy adm-copy">
          <p>{inline(family.body)}</p>
        </div>
      </Container>
    </section>
  );
}
