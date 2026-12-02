import Image from "next/image";

import { Paragraphs } from "@/components/content/text";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import ourTeachers from "@/content/pages/our-teachers";
import { pageContent } from "@/lib/server/page-content";

/** #5d7977a — the closing band about the wider team. */
export default function TeachersClosing() {
  const { closing } = pageContent(ourTeachers);
  return (
    <section className="teachers-closing">
      <Container>
        <div className="teachers-closing__inner">
          {/* #7830c78 — decorative display word, no reveal in the save. */}
          <p className="teachers-display">
            {closing.display}
          </p>

          <div className="teachers-closing__split">
            {/* #9aa4fec — hidden on phones. #7d74ecc drifts left on scroll. */}
            <div className="teachers-closing__art max-md:hidden">
              <Image
                src="/images/home/illustration-people-2.svg"
                alt=""
                width={227}
                height={400}
                unoptimized
                data-fx='{"translateX":{"direction":"negative","speed":1,"affectedRange":{"start":0,"end":54}}}'
                data-fx-devices="desktop"
              />
            </div>

            <div className="teachers-closing__copy">
              <h2>{closing.heading}</h2>
              <div className="card-copy">
                <Paragraphs text={closing.body} />
              </div>
              <div>
                <Button href="/about">{closing.button}</Button>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
