import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { fillImageProps, posterProps } from "@/components/content/image";
import { heroVideoFiles } from "@/components/content/video";
import { inline } from "@/components/content/text";
import HomeExperience from "@/components/sections/HomeExperience";
import HomeHeroVideo from "@/components/sections/HomeHeroVideo";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import ShapeDivider from "@/components/ui/ShapeDivider";
import VideoFrame from "@/components/ui/VideoFrame";
import home from "@/content/pages/home";
import { displayPhone, site } from "@/lib/site";
import { pageContent } from "@/lib/server/page-content";
import { siteDetails } from "@/lib/server/site-details";

/* The words, photos and search-result text are editable in the portal (src/content/pages/home.ts).
   The search description always starts with the school's tagline from src/lib/site.ts. */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = pageContent(home);
  return { title: seo.title, description: `${site.tagline}. ${seo.description}` };
}

/* Where each class card leads, in the order of the cards in src/content/pages/home.ts. */
const classLinks = ["/programs#baby-class", "/programs#middle-class", "/programs#top-class", "/programs#primary-school"] as const;

/* Where each box at the bottom leads, and its sign, in the order of the boxes in src/content/pages/home.ts. */
const ctaLinks = [
  { href: "/faq", icon: "?" },
  { href: "/schedule-a-tour", icon: "⌂" },
  { href: "/how-to-apply", icon: "✓" },
] as const;

export default function HomePage() {
  const info = siteDetails();
  const { hero, passion, classes, tour, contact, news, happy, cta } = pageContent(home);
  return (
    <>
      <section className="home-one-hero">
        <HomeHeroVideo uploaded={hero.video.replaced ? heroVideoFiles(hero.video.src, hero.video.width, hero.video.height) : undefined} />
        <ShapeDivider position="top" />
        <ShapeDivider position="bottom" />
        <div className="home-one-hero-shade" />
        <div className="home-one-floral">
          <Image data-reveal="zoomIn" data-delay="700" src="/images/home/bird.svg" alt="" width={112} height={86} priority unoptimized className="home-one-bird" />
          <div className="home-one-title">
            <h1 className="sr-only">Welcome to {site.name} — {site.tagline}</h1>
            <p data-reveal="fadeInUp" data-delay="900">{hero.before}</p>
            <strong data-reveal="zoomInDown" data-delay="400">{hero.word}</strong>
            <p data-reveal="fadeInDown" data-delay="900">{hero.after}</p>
          </div>
          <div data-reveal="zoomIn" data-delay="700" className="home-one-people"><Button href="/about">{hero.button}</Button></div>
        </div>
        <Image data-reveal="rubberBand" data-delay="300" data-motion="home-dots" src="/images/home/dots.svg" alt="" width={771} height={445} unoptimized className="home-one-dots" />
      </section>

      <section className="home-passion">
        <Container>
          <div className="home-passion-heading">
            <span data-reveal="fadeIn">{passion.word}</span>
            <div><h2>{passion.heading}</h2><p>{inline(passion.intro)}</p></div>
          </div>
          <HomeExperience features={passion.features} pauseLabel={passion.pause} playLabel={passion.play} />
          <div className="home-passion-illustration" data-motion="home-people"><Image src="/images/home/illustration-people-1.svg" alt="" width={210} height={268} unoptimized /></div>
        </Container>
      </section>

      <section className="home-programs">
        <Container>
          <div className="home-section-heading"><span>{classes.word}</span><h2>{classes.heading}</h2></div>
          <div className="home-program-grid">
            {classes.cards.map((card, index) => (
              <Link href={classLinks[index]} key={classLinks[index]} className="home-program-card">
                <div className="home-program-photo"><Image {...fillImageProps(card.photo)} alt={card.photo.alt} fill sizes="(min-width: 1025px) 25vw, (min-width: 768px) 50vw, 100vw" /></div>
                <h3>{card.title}</h3><p>{card.text}</p><span>{card.ages}</span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="home-tour">
        <Container className="home-tour-layout">
          <div className="home-tour-person" data-motion="home-person"><Image src="/images/home/illustration-people-2.svg" alt="" width={227} height={400} unoptimized /></div>
          <div className="home-tour-copy">
            <div className="home-section-heading"><span>{tour.word}</span><h2>{tour.heading}</h2></div>
            <p>{inline(tour.body)}</p>
            <div className="home-tour-actions"><Button href="/schedule-a-tour">{tour.button}</Button><span>{tour.or}</span><Link href="/how-to-apply">{tour.link}</Link></div>
          </div>
        </Container>
      </section>

      <section className="home-contact"><Container className="home-contact-grid">
        <div><h4>{info.addressLines[0]}</h4><p>{info.addressLines[1]}</p></div><div><h4>{contact.findUs}</h4><p>{info.addressDetail}</p></div><div><h4>{contact.phone}</h4><a href={info.phoneHref}>{displayPhone(info.phone)}</a></div><div><h4>{contact.email}</h4><a href={`mailto:${info.email}`}>{info.email}</a></div>
      </Container></section>

      <section className="home-news">
        <ShapeDivider position="top" /><ShapeDivider position="bottom" />
        <Container>
          <div className="home-section-heading"><span>{news.word}</span></div>
          <div className="home-news-grid">{news.cards.map((post, index) => (
            <article key={index} className="home-news-card"><Link href="/blog"><div className="home-news-photo"><Image {...fillImageProps(post.photo)} alt={post.photo.alt} fill sizes="(min-width: 1025px) 33vw, 100vw" /></div></Link><span>{post.tag}</span><h3><Link href="/blog">{post.title}</Link></h3></article>
          ))}</div>
          <div className="home-news-more"><Button href="/blog" variant="outline">{news.button}</Button></div>
        </Container>
      </section>

      <section className="home-testimonials"><Container className="home-testimonial-layout">
        <div className="home-testimonial-tv" data-reveal="jello"><Image src="/images/tv-top.svg" alt="" width={266} height={129} unoptimized className="home-tv-top" /><div className="home-tv-screen"><VideoFrame videoId={happy.film.id} title={happy.film.title} {...posterProps(happy.poster)} /></div><Image src="/images/tv-bottom.svg" alt="" width={205} height={53} unoptimized className="home-tv-bottom" /></div>
        <div className="home-testimonial-copy"><div className="home-section-heading"><span>{happy.word}</span><h2>{inline(happy.heading)}</h2></div><p>{inline(happy.body)}</p><Button href="/about" variant="outline">{happy.button}</Button></div>
        <Image src="/images/home/illustration-people-3.svg" alt="" width={320} height={250} unoptimized className="home-testimonial-people" />
      </Container></section>

      <section className="home-cta"><Container className="home-cta-grid">
        {cta.boxes.map((box, index) => (
          <Link href={ctaLinks[index].href} key={ctaLinks[index].href}><span>{ctaLinks[index].icon}</span><div><h3>{box.title}</h3><p>{box.text}</p></div></Link>
        ))}
      </Container></section>
    </>
  );
}
