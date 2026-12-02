import VideoLightbox from "@/components/programs/VideoLightbox";
import Container from "@/components/ui/Container";
import ShapeDivider from "@/components/ui/ShapeDivider";
import programs from "@/content/pages/programs";
import { pageContent } from "@/lib/server/page-content";

/**
 * post-46 #f948bec: a full-width band whose Elementor background is a YouTube
 * clip, with a single play button in the middle that opens a second clip in a
 * lightbox. Nothing may reach youtube.com before a gesture, so the band keeps
 * the theme's deep teal and only the button loads a player: the school's own
 * film, editable in the portal (Website pages › Programs › Film).
 */
export default function ProgramsVideoBand() {
  const { video } = pageContent(programs);
  return (
    <section className="programs-video">
      <ShapeDivider position="top" />
      <ShapeDivider position="bottom" />
      <Container>
        <div className="programs-video__inner">
          <VideoLightbox videoId={video.film.id} label="Play the video" title={video.film.title} />
        </div>
      </Container>
    </section>
  );
}
