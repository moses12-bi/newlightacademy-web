import Image from "next/image";

import { inline } from "@/components/content/text";
import SiteChrome from "@/components/layout/SiteChrome";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import ShapeDivider from "@/components/ui/ShapeDivider";
import notFoundPage from "@/content/pages/not-found";
import { pageContent } from "@/lib/server/page-content";

/* Unmatched URLs render here, outside the (site) group, so this page brings
   the site's header and footer itself. Its words are editable in the portal
   (src/content/pages/not-found.ts). */
export default function NotFound() {
  const { message } = pageContent(notFoundPage);
  return (
    <SiteChrome>
      <section className="relative overflow-hidden bg-accent-8 py-[100px] min-[1025px]:py-[130px]">
        <ShapeDivider position="top" />
        <ShapeDivider position="bottom" />
        <Container className="relative z-[2]">
          <div className="mx-auto flex max-w-[720px] flex-col items-center text-center">
            <Image
              src="/images/fox-color.svg"
              alt=""
              width={157}
              height={145}
              unoptimized
              className="h-auto w-[120px]"
            />
            <p className="mt-6 text-sm font-semibold tracking-[0.2em] text-accent-1 uppercase">
              {message.kicker}
            </p>
            <h1 className="mt-4">{message.heading}</h1>
            <p className="mt-5 text-[20px]">{inline(message.body)}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button href="/">{message.home}</Button>
              <Button href="/about" variant="outline">
                {message.about}
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </SiteChrome>
  );
}
