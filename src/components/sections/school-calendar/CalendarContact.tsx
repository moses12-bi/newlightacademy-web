import { Fragment } from "react";
import Container from "@/components/ui/Container";
import schoolCalendar from "@/content/pages/school-calendar";
import { displayPhone, hasAddress, hasEmail, hasPhone, site } from "@/lib/site";
import { pageContent } from "@/lib/server/page-content";
import { siteDetails } from "@/lib/server/site-details";

/**
 * post-1095 #7d669c8 — the four-up address row that closes the page, with the
 * snail illustration along the bottom edge. The saved widgets are h4s, but they
 * are an address block rather than section headings, so they keep the size and
 * lose the heading role. The address, phone and email come from School details;
 * only the small labels are editable in the portal
 * (src/content/pages/school-calendar.ts, section `contact`).
 */
export default function CalendarContact() {
  const info = siteDetails();
  const { contact } = pageContent(schoolCalendar);
  return (
    <section className="calendar-contact" aria-label="Contact details">
      <Container>
        <address className="calendar-contact__grid not-italic">
          <div>
            <p>{site.name}</p>
          </div>
          {hasAddress(info) ? (
            <div>
              <p>
                {info.addressLines.map((line) => (
                  <Fragment key={line}>
                    {line}
                    <br />
                  </Fragment>
                ))}
              </p>
            </div>
          ) : null}
          {hasPhone(info) ? (
            <div>
              <p>
                {contact.phone}
                <br />
                <a href={info.phoneHref}>{displayPhone(info.phone)}</a>
              </p>
            </div>
          ) : null}
          {hasEmail(info) ? (
            <div>
              <p>
                {contact.email}
                <br />
                <a href={`mailto:${info.email}`}>{info.email}</a>
              </p>
            </div>
          ) : null}
        </address>
      </Container>
    </section>
  );
}
