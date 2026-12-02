import Image from "next/image";

import { imageProps } from "@/components/content/image";
import { Paragraphs } from "@/components/content/text";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import makeAPayment from "@/content/pages/make-a-payment";
import { pageContent } from "@/lib/server/page-content";

/**
 * post-1091 #238b138 — a cream band with the snail illustration along its
 * bottom edge: the photo on the left slides under the white copy card. The
 * words and the photo are editable in the portal
 * (src/content/pages/make-a-payment.ts, section `fees`).
 */
export default function PaymentIntro() {
  const { fees } = pageContent(makeAPayment);
  return (
    <section className="payment-intro">
      <Container>
        <div className="payment-split">
          <div className="payment-photo payment-photo--left">
            <Image
              {...imageProps(fees.photo)}
              alt={fees.photo.alt}
              sizes="(max-width: 1024px) 100vw, 50vw"
              data-fx='{"translateY":{"speed":4,"affectedRange":{"start":0,"end":100}}}'
              data-fx-range="page"
              data-fx-devices="desktop"
            />
          </div>

          <div className="payment-card">
            <h2 data-reveal="fadeIn" data-delay="200">
              {fees.heading}
            </h2>
            <div>
              <Paragraphs text={fees.body} />
            </div>
            <Button href="/location">{fees.button}</Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
