import type { Metadata } from "next";
import Image from "next/image";

import { inline } from "@/components/content/text";
import DailyScheduleList from "@/components/sections/daily-schedule/DailyScheduleList";
import Container from "@/components/ui/Container";
import dailySchedule from "@/content/pages/daily-schedule";
import { pageContent } from "@/lib/server/page-content";

/* The words and search-result text are editable in the portal (src/content/pages/daily-schedule.ts). */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = pageContent(dailySchedule);
  return { title: seo.title, description: seo.description };
}

export default function DailySchedulePage() {
  const { hero } = pageContent(dailySchedule);
  return (
    /* #be4501c — one section, a sticky 40% column and the schedule beside it. */
    <section className="daily">
      <Container>
        <div className="daily__layout">
          <div className="daily__aside">
            {/* #75276b1c: `sticky: top`, 100px offset, desktop and tablet only. */}
            <div className="daily__sticky">
              {/* The nested template post-2265 supplies the title, lead and art. */}
              <h1 className="daily__title">{hero.heading}</h1>
              <p className="daily__lead">{inline(hero.lead)}</p>
              <div className="daily__art">
                {/* #45fef99b: wobble on entry, then a slow counter-rotation on scroll. */}
                <Image
                  src="/images/home/illustration-people-2.svg"
                  alt=""
                  width={227}
                  height={400}
                  unoptimized
                  data-reveal="wobble"
                  data-fx='{"rotateZ":{"direction":"negative","speed":1.2,"affectedRange":{"start":0,"end":50}}}'
                  data-fx-devices="desktop"
                />
              </div>
            </div>
          </div>

          <DailyScheduleList />
        </div>
      </Container>
    </section>
  );
}
