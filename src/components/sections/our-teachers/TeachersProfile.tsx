import Image from "next/image";

import { imageProps } from "@/components/content/image";
import { inline } from "@/components/content/text";
import Container from "@/components/ui/Container";
import Counter from "@/components/ui/Counter";
import ourTeachers from "@/content/pages/our-teachers";
import { pageContent } from "@/lib/server/page-content";

interface Stat {
  end: number;
  suffix?: string;
  label: string;
}

/**
 * #77ad163 — two counters in the narrow column, two in the wide one.
 *
 * Both arrays are empty on purpose: the school has not given us a figure for
 * anything countable, and a number on a school website reads as a fact. Add
 * confirmed figures here (two per column) and the block renders itself again.
 */
const STATS_LEFT: Stat[] = [];
const STATS_RIGHT: Stat[] = [];

function StatBlock({ stat }: { stat: Stat }) {
  return (
    <div className="teachers-stat">
      {/* #cced62e and friends: `_animation: zoomIn` on the counter... */}
      <div data-reveal="zoomIn">
        <Counter end={stat.end} suffix={stat.suffix} />
      </div>
      {/* ...and `slideInUp` on the label, which is its own widget. */}
      <div className="teachers-stat__label" data-reveal="slideInUp">
        {stat.label}
      </div>
    </div>
  );
}

/** #a26fb86 — the teaching team, in a 1000px well. */
export default function TeachersProfile() {
  const { founder } = pageContent(ourTeachers);
  return (
    <section className="teachers-profile">
      <Container>
        <div className="teachers-profile__inner">
          {/* #edea31b: the column itself reveals with fadeIn after 500ms. */}
          <div className="teachers-profile__photo" data-reveal="fadeIn" data-delay="500">
            {/* #a07e97c — desktop and tablet only. */}
            <div className="teachers-profile__portrait max-md:hidden">
              <Image
                {...imageProps(founder.photo)}
                alt={founder.photo.alt}
                sizes="(max-width: 1024px) 45vw, 480px"
              />
            </div>
            {/* #48c9651 — phones only. */}
            <div className="teachers-profile__mobile-photo md:hidden">
              <Image
                {...imageProps(founder.photo)}
                alt={founder.photo.alt}
                sizes="100vw"
              />
            </div>
          </div>

          <div className="teachers-profile__copy">
            <h2>{founder.heading}</h2>
            {/* The save marks the role as an h4 directly under the h2; rendered as a
                paragraph so the page outline has no level skip. */}
            <p className="teachers-profile__role">{founder.role}</p>
            <p className="teachers-profile__intro">{inline(founder.intro)}</p>

            {STATS_LEFT.length > 0 || STATS_RIGHT.length > 0 ? (
              <div className="teachers-stats">
                <div className="teachers-stats__col">
                  {STATS_LEFT.map((stat) => (
                    <StatBlock key={stat.label} stat={stat} />
                  ))}
                </div>
                <div className="teachers-stats__col">
                  {STATS_RIGHT.map((stat) => (
                    <StatBlock key={stat.label} stat={stat} />
                  ))}
                </div>
              </div>
            ) : null}

            <p className="teachers-profile__story">{inline(founder.story)}</p>

            {/* The theme closes this block with a decorative signature flourish.
                Under a named role it reads as the Director's own signature, which the
                school has not supplied, so it is left out rather than faked. */}

            {/* #d5049bc — hidden on phones in the save. */}
            <p className="teachers-profile__since max-md:hidden">
              <em>{founder.signOff}</em>
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
