import Image from "next/image";

import { imageProps } from "@/components/content/image";
import { inline, Paragraphs } from "@/components/content/text";
import Container from "@/components/ui/Container";
import ShapeDivider from "@/components/ui/ShapeDivider";
import makeAPayment from "@/content/pages/make-a-payment";
import { pageContent } from "@/lib/server/page-content";

/**
 * post-1091 #6f2904b — the second cream band, closed by a wavy edge. It carries
 * `elementor-reverse-mobile`, so the photo leads on phones. The words and the
 * photo are editable in the portal (src/content/pages/make-a-payment.ts,
 * sections `payments` and `questions`).
 */
export default function PaymentOnline() {
  const { payments, questions } = pageContent(makeAPayment);
  return (
    <section className="payment-online">
      <ShapeDivider position="bottom" />

      <Container>
        <div className="payment-split">
          <div className="payment-card">
            <h2 data-reveal="fadeIn" data-delay="200">
              {payments.heading}
            </h2>
            <p>{inline(payments.intro)}</p>
            <div>
              <Paragraphs text={payments.body} />
            </div>

            <h2 data-reveal="fadeIn" data-delay="200">
              {questions.heading}
            </h2>
            <div>
              {/* No amounts, accounts or payment codes belong on a public page:
                  the school gives those to each family directly. */}
              <Paragraphs text={questions.body} />
            </div>
          </div>

          <div className="payment-photo payment-photo--right">
            <Image
              {...imageProps(payments.photo)}
              alt={payments.photo.alt}
              sizes="(max-width: 1024px) 100vw, 50vw"
              data-fx='{"translateY":{"speed":4,"affectedRange":{"start":0,"end":100}}}'
              data-fx-range="page"
              data-fx-devices="desktop"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
