import { Fragment } from "react";
import Image from "next/image";

import { inline } from "@/components/content/text";
import Container from "@/components/ui/Container";
import ContactForm from "@/components/ui/ContactForm";
import { visitFormFields } from "@/components/ui/visit-form-fields";
import parents from "@/content/pages/parents";
import { displayPhone, hasAddress, hasEmail, hasPhone, site } from "@/lib/site";
import { pageContent } from "@/lib/server/page-content";
import { siteDetails } from "@/lib/server/site-details";

/**
 * post-3216 #a7c3a39 — the oversized "Come" lettering over a 900px well that
 * pairs the school's address with the enquiry form. The inner section carries
 * `elementor-reverse-mobile`, so on phones the form comes first.
 *
 * The words around the address and the form are editable in the portal
 * (src/content/pages/parents.ts, section `visit`); the address, phone and email
 * come from School details, and the form keeps its own wording.
 */
export default function ParentsVisit() {
  const info = siteDetails();
  const { visit } = pageContent(parents);
  return (
    <section className="parents-visit">
      <Container>
        <div className="parents-come" data-reveal="zoomInDown" data-reveal-mobile="none">
          {visit.word}
        </div>

        <div className="parents-visit__inner">
          <div className="parents-visit__art">
            <Image
              src="/images/home/illustration-people-2.svg"
              alt=""
              width={227}
              height={400}
              unoptimized
              data-fx='{"translateX":{"direction":"negative","speed":1,"affectedRange":{"start":0,"end":54}}}'
              data-fx-devices="desktop"
            />
            <h3>{site.name}</h3>
            <div className="parents-visit__address">
              {hasAddress(info) ? (
                <p>
                  {info.addressLines.map((line) => (
                    <Fragment key={line}>
                      {line}
                      <br />
                    </Fragment>
                  ))}
                </p>
              ) : null}
              {hasPhone(info) ? (
                <p>
                  <strong>{visit.phone}</strong>
                  <br />
                  <a href={info.phoneHref}>{displayPhone(info.phone)}</a>
                </p>
              ) : null}
              {hasEmail(info) ? (
                <p>
                  <strong>{visit.email}</strong>
                  <br />
                  <a href={`mailto:${info.email}`}>{info.email}</a>
                </p>
              ) : null}
            </div>
          </div>

          <div className="parents-visit__form">
            <h2>{visit.heading}</h2>
            <p className="parents-visit__lead">{inline(visit.lead)}</p>
            <ContactForm
              name="Family enquiry"
              fields={visitFormFields}
              submitLabel="Submit my information"
              formId="visit"
              successMessage="Thank you — your details have reached the school office. We will be in touch soon."
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
