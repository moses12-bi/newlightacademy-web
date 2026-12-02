import type { Metadata } from "next";

import BlogFeed from "@/components/sections/blog/BlogFeed";
import PageHero from "@/components/ui/PageHero";
import blog from "@/content/pages/blog";
import { pageContent } from "@/lib/server/page-content";
import { publishedPosts } from "@/lib/server/public-blog";
import { siteDetails } from "@/lib/server/site-details";
import { socialByIcon } from "@/lib/site";

/* The words and search-result text are editable in the portal (src/content/pages/blog.ts);
   the posts are written in its Blog section. */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = pageContent(blog);
  return { title: seo.title, description: seo.description };
}

/* Posts come from the staff portal's database, so the page is rendered per request. */
export const dynamic = "force-dynamic";

export default function BlogPage() {
  const content = pageContent(blog);
  return (
    <>
      {/*
        post-595 #602da732: 140px/60px block padding instead of the shared hero's
        100px/0, and a 50%-white overlay over the cream (var(--color-accent-8) -> var(--color-surface-warm)) so the
        cream bottom wave reads against the cream band that follows. Both arrive
        as inline values rather than as overrides of the shared `w-hero` rules;
        `--blog-hero-pad` is re-declared per breakpoint in styles/misc.css.
      */}
      <PageHero
        title={content.hero.heading}
        titleReveal="fadeIn"
        titleDelay="100"
        className="blog-hero"
        style={{ padding: "var(--blog-hero-pad)", background: "var(--color-surface-warm)" }}
        dividerFill={{ bottom: "var(--color-accent-8)" }}
      />
      <BlogFeed
        posts={publishedPosts()}
        facebookHref={socialByIcon("facebook", siteDetails())?.href}
        text={content.posts}
        facebook={content.facebook}
      />
    </>
  );
}
