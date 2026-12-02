import Image from "next/image";

import { imageProps } from "@/components/content/image";
import { inline } from "@/components/content/text";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import studentHandbook from "@/content/pages/student-handbook";
import { pageContent } from "@/lib/server/page-content";

/**
 * post-1093 #dcea93f — a cream band with the snail along its bottom edge. The
 * photo slides under the white card that holds the two actions. The words and
 * the photo are editable in the portal (src/content/pages/student-handbook.ts,
 * section `intro`).
 */
export default function HandbookIntro() {
  const { intro } = pageContent(studentHandbook);
  return (
    <section className="handbook-intro">
      <Container>
        <div className="handbook-split">
          <div className="handbook-photo">
            <Image
              {...imageProps(intro.photo)}
              alt={intro.photo.alt}
              sizes="(max-width: 1024px) 100vw, 50vw"
              data-fx='{"translateY":{"speed":2,"affectedRange":{"start":0,"end":100}}}'
              data-fx-devices="desktop,tablet"
            />
          </div>

          <div className="handbook-card">
            <h2 data-reveal="fadeIn" data-delay="200">
              {intro.heading}
            </h2>
            <p>{inline(intro.body)}</p>
            <div className="handbook-actions">
              {/* There is no handbook file to link yet, so this stays plain text
                  rather than a download that would not resolve. */}
              <span className="handbook-unavailable">{intro.unavailable}</span>
              <Button href="#read" variant="outline">
                {intro.button}
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
