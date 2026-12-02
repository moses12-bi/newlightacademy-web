import Image from "next/image";

import { inline } from "@/components/content/text";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import schoolCalendar from "@/content/pages/school-calendar";
import { pageContent } from "@/lib/server/page-content";

/**
 * post-1095 #3b6a1e2 — the oversized "Come" lettering over a 1000px well that
 * invites a tour. The inner section carries `elementor-reverse-mobile` and its
 * illustration column is `elementor-hidden-phone`. The words are editable in
 * the portal (src/content/pages/school-calendar.ts, section `visit`).
 */
export default function CalendarVisit() {
  const { visit } = pageContent(schoolCalendar);
  return (
    <section className="calendar-visit">
      <Container>
        <div
          className="calendar-come"
          data-fx='{"scale":{"direction":"in-out","speed":2,"range":{"start":0,"end":40}}}'
          data-fx-devices="desktop"
        >
          {visit.word}
        </div>

        <div className="calendar-visit__inner">
          <div className="calendar-visit__art">
            <Image
              src="/images/home/illustration-people-2.svg"
              alt=""
              width={227}
              height={400}
              unoptimized
              data-fx='{"translateX":{"direction":"negative","speed":1,"affectedRange":{"start":0,"end":54}}}'
              data-fx-devices="desktop,tablet,mobile"
            />
          </div>

          <div className="calendar-visit__copy">
            <h2>{visit.heading}</h2>
            <p>{inline(visit.body)}</p>
            <div className="calendar-visit__actions">
              <Button href="/schedule-a-tour">{visit.button}</Button>
              <p className="calendar-visit__or">{visit.or}</p>
              <Button href="/how-to-apply" variant="outline">
                {visit.apply}
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
