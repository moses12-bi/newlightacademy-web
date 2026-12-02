import type { Metadata } from "next";

import { inline } from "@/components/content/text";
import Container from "@/components/ui/Container";
import PageHero from "@/components/ui/PageHero";
import ReviewForm from "@/components/sections/reviews/ReviewForm";
import reviewsPage from "@/content/pages/reviews";
import { pageContent } from "@/lib/server/page-content";
import { listReviews, type ReviewRow } from "@/lib/server/reviews";

/* The words and search-result text are editable in the portal (src/content/pages/reviews.ts);
   the reviews are published in its Reviews section, and the form's wording stays in ReviewForm. */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = pageContent(reviewsPage);
  return { title: seo.title, description: seo.description };
}

/* Reviews are published from the staff portal, so the page is rendered per request. */
export const dynamic = "force-dynamic";

function publishedReviews(): ReviewRow[] {
  try {
    return listReviews("published");
  } catch (error) {
    console.warn("[reviews] portal database unavailable:", error);
    return [];
  }
}

/**
 * Only reviews a member of staff has approved in the portal appear here —
 * nothing is shown on submission, and nothing is ever written for the school.
 */
export default function ReviewsPage() {
  const reviews = publishedReviews();
  const { hero, list, form } = pageContent(reviewsPage);

  return (
    <>
      <PageHero title={hero.heading} titleReveal="fadeIn" titleDelay="100" dividerFill={{ bottom: "var(--color-accent-8)" }} />
      <section className="reviews-band bg-accent-8">
        <Container>
          {reviews.length ? (
            <div className="reviews-list">
              {reviews.map((review) => (
                <figure key={review.id} className="review-card">
                  <div className="review-card__stars" aria-label={`${review.rating} out of 5 stars`}>
                    {"★".repeat(review.rating)}
                    {"☆".repeat(5 - review.rating)}
                  </div>
                  <blockquote>{review.body}</blockquote>
                  <figcaption>
                    {review.author_name}
                    {review.relation ? <span>{review.relation}</span> : null}
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <p className="reviews-empty">{inline(list.empty)}</p>
          )}

          <div className="reviews-form">
            <h2>{form.heading}</h2>
            <p>{inline(form.intro)}</p>
            <ReviewForm />
          </div>
        </Container>
      </section>
    </>
  );
}
