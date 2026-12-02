import Image from "next/image";

import { inline } from "@/components/content/text";
import Container from "@/components/ui/Container";
import ShapeDivider from "@/components/ui/ShapeDivider";
import about from "@/content/pages/about";
import { pageContent } from "@/lib/server/page-content";

export default function AboutHero() {
  const { hero } = pageContent(about);
  return (
    <section className="about-hero relative overflow-hidden bg-accent-8">
      <ShapeDivider position="top" />
      <ShapeDivider position="bottom" />

      <Container className="hero-layout">
        <div className="hero-copy flex flex-col gap-[10px]">
          <h1 data-reveal="fadeIn">{hero.heading}</h1>
          <p data-reveal="fadeIn" data-delay="200" className="hero-subtitle">
            {inline(hero.lead)}
          </p>
        </div>

        <div className="hero-art" data-reveal="bounceInUp">
          <div data-motion="fox">
            <Image
              src="/images/fox-color.svg"
              alt=""
              width={157}
              height={145}
              priority
              unoptimized
              className="hero-fox"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
