import Image from "next/image";

import { posterProps } from "@/components/content/image";
import { inline } from "@/components/content/text";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import IconList from "@/components/ui/IconList";
import VideoFrame from "@/components/ui/VideoFrame";
import about from "@/content/pages/about";
import { pageContent } from "@/lib/server/page-content";
import { schoolVideo } from "@/lib/site";

export default function OurHistory() {
  const { history } = pageContent(about);
  return (
    <section className="history-section relative overflow-hidden">
      <Container className="section-layout">
        <div className="history-tv">
          <Image
            src="/images/tv-top.svg"
            alt=""
            width={266}
            height={129}
            unoptimized
            className="mx-auto block h-auto w-[266px] max-w-full"
          />
          <div className="-my-px overflow-hidden rounded-[36px] border-[20px] border-solid border-accent-3">
            <VideoFrame videoId={schoolVideo.id} title={schoolVideo.title} {...posterProps(history.poster)} />
          </div>
          <Image
            src="/images/tv-bottom.svg"
            alt=""
            width={205}
            height={53}
            unoptimized
            className="mx-auto block h-auto w-[205px] max-w-full"
          />
        </div>

        <div className="history-copy">
          <h2 data-reveal="fadeIn" data-delay="200">{history.heading}</h2>
          <p className="mt-5">{inline(history.body)}</p>
          <IconList items={history.points} className="mt-5 font-bold" />
          <div className="pt-[10px]">
            <Button href="/our-teachers" variant="outline">
              {history.button}
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
