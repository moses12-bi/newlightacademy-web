"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { SyntheticEvent } from "react";

import type { HeroVideoFiles } from "@/components/content/video";
import { PauseIcon, PlayIcon } from "@/components/ui/icons";

import files from "./hero-video.json";
import poster from "./hero-video-poster.jpg";

/* Reduced motion, the browser's data saver and a very slow connection all mean:
   do not start a video by yourself. Each can change while the page is open. */
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

type NetworkInformation = EventTarget & { saveData?: boolean; effectiveType?: string };
const connection = (): NetworkInformation | undefined =>
  (navigator as Navigator & { connection?: NetworkInformation }).connection;

function subscribeAutoplay(onChange: () => void): () => void {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  connection()?.addEventListener("change", onChange);
  return () => {
    query.removeEventListener("change", onChange);
    connection()?.removeEventListener("change", onChange);
  };
}

/* "3g" is left out on purpose: Chrome reports it whenever round trips to any server
   are slow, which would stop the video for many visitors whose link copes. */
const autoplayAllowed = (): boolean => {
  const link = connection();
  return (
    !window.matchMedia(REDUCED_MOTION).matches &&
    link?.saveData !== true &&
    link?.effectiveType !== "2g" &&
    link?.effectiveType !== "slow-2g"
  );
};

const subscribeNothing = () => () => {};

/* The square cut goes where the hero is at least as tall as it is wide (it is
   590px tall below 768px), so `cover` scales it by its height, just as it scales
   the still. Anywhere wider, the wide file frames like the still. */
const SQUARE = "(max-width: 590px)";
const WIDE = "(min-width: 591px)";

/**
 * The home hero's background: the school's film of a school day, muted and on
 * a loop. The page opens on a still of its first frame, and the video fades in
 * over it once it plays, so nothing jumps.
 *
 * The video is fetched only when it is about to play, after the page itself has
 * loaded. Visitors who ask for reduced motion or reduced data keep the still, and
 * the button starts the video if they want it. The button also stops it, which a
 * moving background needs (WCAG 2.2.2). It plays only while the hero is on screen.
 *
 * scripts/encode-hero-video.cjs makes the files, the still and hero-video.json.
 * A video staff upload in the portal (Website pages › Home page) replaces them:
 * `uploaded` is Cloudinary's two cuts of it and its still
 * (src/components/content/video.ts). Should that still fail to load, the
 * site's own still shows instead, so the hero is never left empty.
 */
export default function HomeHeroVideo({ uploaded }: { uploaded?: HeroVideoFiles }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  /* Null until the visitor uses the button; until then autoplayAllowed decides. */
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  /* Its first frame is up: from then on the video covers the still, playing or paused. */
  const [shown, setShown] = useState(false);
  /* No file could be played: the still stays, and the button goes. */
  const [failed, setFailed] = useState(false);
  /* An uploaded video's still could not be loaded: show the site's own. */
  const [stillFailed, setStillFailed] = useState(false);
  const autoplay = useSyncExternalStore(subscribeAutoplay, autoplayAllowed, () => false);
  /* In the server's HTML the button could do nothing, so it appears with the script. */
  const hydrated = useSyncExternalStore(subscribeNothing, () => true, () => false);
  const playing = choice ? choice === "play" : autoplay;

  const fail = useCallback(() => {
    setFailed(true);
    setShown(false);
  }, []);

  /* Only the <video>'s own error counts. React hands this handler the error
     events of the <source> children too, and a <source> fires one whenever it
     is passed over: when its `media` does not match (the wide files, on a
     phone, every time the browser picks a file) or when it fails and the next
     file plays instead. Treating those as failures hid the button for good —
     on a phone turned upright, for one. */
  const videoError = useCallback(
    (event: SyntheticEvent<HTMLVideoElement>) => {
      if (event.target === event.currentTarget) fail();
    },
    [fail],
  );

  /* A refused play(). NotAllowedError: the browser will not start it without a
     click (iOS Low Power Mode does this), so offer the button. Anything else is
     left alone: Chrome also rejects with NotSupportedError when one file fails,
     though it then plays the next; a real failure shows as the errors below. */
  const settle = useCallback((error: unknown) => {
    if (error instanceof DOMException && error.name === "NotAllowedError") setChoice("pause");
  }, []);

  /* Plays while the hero is on screen, from the moment the page has loaded, so the
     page's own images and fonts come first; the still covers the wait. */
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!playing) {
      video.pause();
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      /* Several changes can arrive together; the last one is the current state. */
      if (!entries[entries.length - 1].isIntersecting) {
        video.pause();
        return;
      }
      /* Browsers only start a video by themselves while it is muted. */
      video.muted = true;
      video.play().catch(settle);
    });
    const start = () => observer.observe(video);
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      observer.disconnect();
      video.pause();
    };
  }, [playing, settle]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    /* `media` is read once, when the browser picks a file. Turning a phone sideways
       crosses SQUARE, so pick again; the still shows while the new file loads. */
    const query = window.matchMedia(SQUARE);
    const pickAgain = () => {
      if (video.networkState === HTMLMediaElement.NETWORK_EMPTY) return;
      const resume = !video.paused;
      setShown(false);
      video.load();
      if (resume) video.play().catch(settle);
    };
    query.addEventListener("change", pickAgain);
    return () => {
      query.removeEventListener("change", pickAgain);
      video.pause();
      /* Leaving the page stops the download too: by now React has taken the
         hero out of the page, and load() on a video that is no longer in it
         drops the file and fetches nothing new. While it is still in the page
         (React's development-mode remount, Fast Refresh) it is left alone:
         Chromium ignores preload="none" after an explicit load() and would
         start downloading the file. */
      if (!video.isConnected) video.load();
    };
  }, [settle]);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (playing) {
      setChoice("pause");
      video.pause();
      return;
    }
    setChoice("play");
    /* Called inside the click, so a browser that refused to autoplay accepts it. */
    video.muted = true;
    video.play().catch(settle);
  };

  const label = playing ? "Pause the video" : "Play the video";
  return (
    <>
      <div className="home-one-media" aria-hidden="true">
        {uploaded && !stillFailed ? (
          <Image
            src={uploaded.still}
            alt=""
            fill
            preload
            fetchPriority="high"
            sizes="1920px"
            className="home-one-poster"
            onError={() => setStillFailed(true)}
          />
        ) : (
          <Image src={poster} alt="" fill preload fetchPriority="high" sizes="1920px" className="home-one-poster" />
        )}
        <video
          ref={videoRef}
          className="home-one-video"
          data-shown={shown || undefined}
          muted
          loop
          playsInline
          preload="none"
          disablePictureInPicture
          disableRemotePlayback
          onPlaying={() => {
            setShown(true);
            setFailed(false);
          }}
          onError={videoError}
        >
          {/* The first file a browser can play wins: AV1 where it decodes it, H.264
              everywhere else. The wide files come first, so a browser that ignores
              `media` here (Chrome and Firefox before 120) gets one that frames like the still. */}
          {uploaded ? (
            <>
              {uploaded.wide.map((file) => (
                <source key={file.src} media={WIDE} src={file.src} type={file.type} />
              ))}
              {uploaded.square.map((file, index) => (
                <source key={file.src} src={file.src} type={file.type} onError={index === uploaded.square.length - 1 ? fail : undefined} />
              ))}
            </>
          ) : (
            <>
              <source media={WIDE} src={files.wide.av1.src} type={files.wide.av1.type} />
              <source media={WIDE} src={files.wide.h264.src} type={files.wide.h264.type} />
              <source src={files.square.av1.src} type={files.square.av1.type} />
              {/* An error here means every file has failed. */}
              <source src={files.square.h264.src} type={files.square.h264.type} onError={fail} />
            </>
          )}
        </video>
      </div>
      {hydrated && !failed ? (
        <button type="button" className="home-one-video-toggle" onClick={toggle} aria-label={label} title={label}>
          {playing ? <PauseIcon /> : <PlayIcon className="home-one-video-play" />}
        </button>
      ) : null}
    </>
  );
}
