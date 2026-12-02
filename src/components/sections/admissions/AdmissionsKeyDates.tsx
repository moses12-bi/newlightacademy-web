import Link from "next/link";

import { inline } from "@/components/content/text";
import Container from "@/components/ui/Container";
import admissions from "@/content/pages/admissions";
import { pageContent } from "@/lib/server/page-content";

/**
 * "Key dates" — post-2461 #aa3d687.
 *
 * A cream band holding four Elementor columns: the heading, then three blocks
 * whose widths are deliberately uneven on desktop (40 / 24 / 18.333 /
 * 17.607 %), even quarters on tablet and stacked on phones. The `<strong>`/
 * `<br>` structure, the column count and the link targets are the saved ones.
 *
 * The saved band printed two hard dates (an application deadline and a
 * financial-aid deadline) belonging to another school. We hold no term dates,
 * intake dates or fee arrangements for this school, so the dated lines are
 * replaced with the honest instruction to ask the office; nothing here is
 * invented and nothing goes stale.
 *
 * The words are editable in the portal (src/content/pages/admissions.ts,
 * section `start`); the structure and the link targets stay here.
 */
export default function AdmissionsKeyDates() {
  const { start } = pageContent(admissions);
  return (
    <section className="adm-band adm-band--cream adm-dates" aria-labelledby="admissions-key-dates">
      <Container>
        <div className="adm-row adm-row--wide">
          <div className="adm-dates__label">
            <h2 id="admissions-key-dates">{start.heading}</h2>
          </div>

          <div className="adm-dates__col adm-copy adm-stack">
            <p>
              <strong>{start.visitTitle}</strong>
              <br />
              <Link href="/schedule-a-tour">{start.visitLink}</Link>
            </p>
          </div>

          <div className="adm-dates__col adm-dates__col--b adm-copy adm-stack">
            <p>{inline(start.applyNote)}</p>
            <p>
              <strong>{start.applyTitle}</strong>
              <br />
              <Link href="/how-to-apply">{start.applyLink}</Link>
            </p>
          </div>

          <div className="adm-dates__col adm-dates__col--c adm-copy adm-stack">
            <p>{inline(start.feesNote)}</p>
            <p>
              <strong>{start.feesTitle}</strong>{" "}
              <br />
              <Link href="/tuition">{start.feesLink}</Link>
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
