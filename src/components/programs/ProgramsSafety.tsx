import Image from "next/image";

import { imageProps } from "@/components/content/image";
import { Paragraphs } from "@/components/content/text";
import Container from "@/components/ui/Container";
import IconList from "@/components/ui/IconList";
import ShapeDivider from "@/components/ui/ShapeDivider";
import programs from "@/content/pages/programs";
import { pageContent } from "@/lib/server/page-content";

const PHOTO_FX = '{"translateY":{"speed":4,"affectedRange":{"start":0,"end":100}}}';

/** post-46 #0da0cbc, the band that closes /programs. */
export default function ProgramsSafety() {
  const { safety } = pageContent(programs);
  return (
    <section className="programs-safety" aria-labelledby="programs-safety-title">
      <ShapeDivider position="bottom" />
      <Container>
        <div className="program-split program-split--reverse">
          <div>
            <div className="program-card">
              <h2 id="programs-safety-title" data-reveal="fadeIn" data-delay="200">
                {safety.heading}
              </h2>
              <div className="card-copy">
                <Paragraphs text={safety.body} />
              </div>
              <IconList items={safety.points} className="font-bold" />
            </div>
          </div>

          <div
            className="programs-safety__photo"
            data-fx={PHOTO_FX}
            data-fx-range="page"
            data-fx-devices="desktop"
          >
            <Image
              {...imageProps(safety.photo)}
              alt={safety.photo.alt}
              sizes="(min-width: 1025px) 50vw, 100vw"
              className="program-photo"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
