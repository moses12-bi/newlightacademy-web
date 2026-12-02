import Image from "next/image";

import { imageProps } from "@/components/content/image";
import { Paragraphs } from "@/components/content/text";
import Container from "@/components/ui/Container";
import FacebookShareLink from "@/components/sections/FacebookShareLink";
import about from "@/content/pages/about";
import { pageContent } from "@/lib/server/page-content";

export default function OurCommunity() {
  const { community } = pageContent(about);
  return (
    <section className="community-section relative overflow-hidden">
      <div className="community-decoration" aria-hidden="true">
        <div data-motion="snail" className="community-snail" />
      </div>
      <Container className="section-layout">
        <div className="section-photo">
          {/* negative margin on the block, so the photo gains 40px of width to
              the right rather than shifting and leaving a gap on the left */}
          <div data-motion="photo" className="photo-motion">
            <Image
              {...imageProps(community.photo)}
              alt={community.photo.alt}
              sizes="(min-width: 1320px) 670px, (min-width: 1025px) 50vw, 100vw"
              className="h-auto w-full rounded-[7px]"
            />
          </div>
        </div>

        <div className="section-card">
          <h2 data-reveal="fadeIn" data-delay="200">{community.heading}</h2>
          <div className="card-copy mt-5">
            <Paragraphs text={community.body} />
          </div>
          <FacebookShareLink
            label={community.facebook}
            className="theme-button mt-6 inline-flex items-center gap-3 rounded-[8px] bg-[var(--color-facebook)] px-5 py-3 text-base font-semibold text-accent-5 transition-opacity duration-300 hover:opacity-85"
          />
        </div>
      </Container>
    </section>
  );
}
