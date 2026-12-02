import Image from "next/image";

import { imageProps } from "@/components/content/image";
import { Paragraphs } from "@/components/content/text";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import ShapeDivider from "@/components/ui/ShapeDivider";
import about from "@/content/pages/about";
import { pageContent } from "@/lib/server/page-content";

export default function OurGraduates() {
  const { graduates } = pageContent(about);
  return (
    <section className="graduates-section relative overflow-hidden">
      <ShapeDivider position="top" />

      <Container className="section-layout">
        <div className="section-card">
          <h2 data-reveal="fadeIn" data-delay="200">{graduates.heading}</h2>
          <div className="card-copy mt-5">
            <Paragraphs text={graduates.body} />
          </div>
          <div className="mt-6">
            <Button href="/careers" variant="outline">
              {graduates.button}
            </Button>
          </div>
        </div>

        <div className="section-photo">
          {/* the negative margin lives on this block so the photo grows 40px
              wider to the left instead of just shifting and leaving a gap */}
          <div data-motion="photo" className="photo-motion">
            <Image
              {...imageProps(graduates.photo)}
              alt={graduates.photo.alt}
              sizes="(min-width: 1320px) 670px, (min-width: 1025px) 50vw, 100vw"
              className="h-auto w-full rounded-[7px]"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
