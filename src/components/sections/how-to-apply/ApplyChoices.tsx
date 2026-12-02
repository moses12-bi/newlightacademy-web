import Container from "@/components/ui/Container";
import FlipBox from "@/components/ui/FlipBox";
import {
  CalendarCheckGlyph,
  InfoCircleGlyph,
} from "@/components/sections/admissions/GroupIcons";
import howToApply from "@/content/pages/how-to-apply";
import { pageContent } from "@/lib/server/page-content";

/**
 * The three flip boxes — post-1064 #49c9db0, #a6c4142 and #922d16f.
 *
 * Left slides in from the left, the middle one cross-fades, the right slides in
 * from the right; only the middle card carries an explicit height (398 / 348 /
 * 450px), the other two use Elementor's 280px default. The column animations
 * come from the saved column settings (pulse, headShake + 200ms, pulse).
 *
 * The saved titles are `h3` under the page `h1`; they are rendered one level up
 * with the original 26px scale pinned in src/styles/admissions.css.
 *
 * Each card's title, text and button text are editable in the portal
 * (src/content/pages/how-to-apply.ts, section `choices`, always three); the
 * icons, the fox, the links and the motion stay here. A card's accessible name
 * is its title, so it follows an edited title.
 */
export default function ApplyChoices() {
  const [info, apply, tour] = pageContent(howToApply).choices.cards;
  return (
    <section className="hta-choices">
      <Container>
        <div className="adm-row">
          <div className="hta-choices__col" data-reveal="pulse">
            <FlipBox
              className="hta-flip"
              effect="slide"
              direction="left"
              heights={{ desktop: 280 }}
              front={{
                icon: <InfoCircleGlyph />,
                title: info.title,
                titleTag: "h2",
                description: info.text,
              }}
              back={{ button: { label: info.button, href: "/location" } }}
              label={info.title}
            />
          </div>

          <div className="hta-choices__col hta-choices__col--middle" data-reveal="headShake" data-delay="200">
            <FlipBox
              className="hta-flip hta-flip--card"
              effect="fade"
              heights={{ desktop: 398, tablet: 348, mobile: 450 }}
              front={{
                image: {
                  src: "/images/fox-color.svg",
                  alt: "",
                  width: 157,
                  height: 145,
                  unoptimized: true,
                },
                title: apply.title,
                titleTag: "h2",
                description: apply.text,
              }}
              back={{ button: { label: apply.button, href: "#form" } }}
              label={apply.title}
            />
          </div>

          <div className="hta-choices__col" data-reveal="pulse">
            <FlipBox
              className="hta-flip hta-flip--last"
              effect="slide"
              direction="right"
              heights={{ desktop: 280 }}
              front={{
                icon: <CalendarCheckGlyph />,
                title: tour.title,
                titleTag: "h2",
                description: tour.text,
              }}
              back={{ button: { label: tour.button, href: "/schedule-a-tour" } }}
              label={tour.title}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
