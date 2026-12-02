import { inline } from "@/components/content/text";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import ShapeDivider from "@/components/ui/ShapeDivider";
import admissions from "@/content/pages/admissions";
import { pageContent } from "@/lib/server/page-content";

/**
 * "Education for your child at <school>" — post-2461 #b6b0197.
 *
 * Cream band with the mountain illustration pinned to the bottom-left corner
 * and a wavy white edge at the bottom. Two columns, 40/60 on desktop and
 * 25/75 on tablet. The words are editable in the portal
 * (src/content/pages/admissions.ts, section `education`).
 */
export default function AdmissionsEducation() {
  const { education } = pageContent(admissions);
  return (
    <section className="adm-band adm-band--cream adm-education" aria-labelledby="admissions-education">
      <ShapeDivider position="bottom" />
      <Container>
        <div className="adm-row adm-row--wide">
          <div className="adm-education__heading">
            <h2 id="admissions-education">{education.heading}</h2>
          </div>

          <div className="adm-education__body adm-copy">
            <p>{inline(education.body)}</p>
            <div className="mt-[30px]">
              <Button href="/about">{education.button}</Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
