import Image from "next/image";

import { imageProps } from "@/components/content/image";
import { inline } from "@/components/content/text";
import Container from "@/components/ui/Container";
import ShapeDivider from "@/components/ui/ShapeDivider";
import programs from "@/content/pages/programs";
import { pageContent } from "@/lib/server/page-content";

const PHOTO_FX = '{"translateY":{"speed":4,"affectedRange":{"start":0,"end":100}}}';

/**
 * post-46 #644c312. The band that pointed parents at a fee table now points
 * them at the school office: no figure is published until the school confirms
 * one.
 */
export default function ProgramsTuition() {
  const { tuition } = pageContent(programs);
  return (
    <section className="programs-tuition" aria-labelledby="programs-tuition-title">
      <ShapeDivider position="top" />
      <Container>
        <div className="program-split">
          <div
            className="programs-tuition__photo"
            data-fx={PHOTO_FX}
            data-fx-range="page"
            data-fx-devices="desktop"
          >
            <Image
              {...imageProps(tuition.photo)}
              alt={tuition.photo.alt}
              sizes="(min-width: 1025px) 50vw, 100vw"
              className="program-photo"
            />
          </div>

          <div>
            <div className="program-card">
              <h2 id="programs-tuition-title" data-reveal="fadeIn" data-delay="200">
                {tuition.heading}
              </h2>
              <p>{inline(tuition.body)}</p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
