import type { Metadata } from "next";

import { inline } from "@/components/content/text";
import PaymentForm from "@/components/sections/make-a-payment/PaymentForm";
import PaymentIntro from "@/components/sections/make-a-payment/PaymentIntro";
import PaymentOnline from "@/components/sections/make-a-payment/PaymentOnline";
import PageHero from "@/components/ui/PageHero";
import makeAPayment from "@/content/pages/make-a-payment";
import { pageContent } from "@/lib/server/page-content";

/* The words, photos and search-result text are editable in the portal (src/content/pages/make-a-payment.ts). */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = pageContent(makeAPayment);
  return { title: seo.title, description: seo.description };
}

export default function MakeAPaymentPage() {
  const { hero } = pageContent(makeAPayment);
  return (
    <>
      {/* post-1091 #cd9dde9 */}
      <PageHero
        title={hero.heading}
        lead={inline(hero.lead)}
        dividerFill={{ top: "var(--color-accent-5)", bottom: "var(--color-accent-8)" }}
        image={{
          src: "/images/home/bird.svg",
          alt: "",
          width: 112,
          height: 86,
          unoptimized: true,
          reveal: "bounceInUp",
        }}
      />
      <PaymentIntro />
      <PaymentOnline />
      <PaymentForm />
    </>
  );
}
