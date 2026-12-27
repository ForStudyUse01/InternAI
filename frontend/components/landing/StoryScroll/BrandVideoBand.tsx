"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { StoryScrollVideo } from "@/components/landing/StoryScroll/StoryScrollVideo";
import { createVideoScrubber, primeVideoOnFirstGesture, type VideoScrubber } from "@/lib/landing/video-scrubber";
import { useMediaQuery } from "@/lib/use-media-query";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const VIDEO_SRC = "/story/internai-brand-intro.mp4";
const POSTER_SRC = "/story/internai-brand-intro-poster.jpg";

/**
 * The brand film. Wide screens pin it full screen: the frame grows, then scroll drives the
 * timeline frame by frame. Phones play it each time it comes into view. Reduced motion shows
 * the final frame and downloads no video. CSS decides the layout (see .hp-cinema), so the
 * server and browser render the same markup.
 */
export function BrandVideoBand() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const scrubberRef = useRef<VideoScrubber | null>(null);
  const [videoEl, setVideoEl] = useState<HTMLVideoElement | null>(null);
  const wide = useMediaQuery("(min-width: 768px)");
  const reducedMotion = useReducedMotion();
  // preload="auto" fetches the whole file, so the element must not exist until the film is close.
  const near = useInView(sectionRef, { margin: "800px 0px" });
  const onScreen = useInView(frameRef, { amount: 0.6 });

  // 0 when the frame pins, 1 when it lets go.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const scale = useTransform(scrollYProgress, [0, 0.28], [0.6, 1]);
  const radius = useTransform(scrollYProgress, [0, 0.28], [40, 0]);
  // The film opens almost black, so it starts where the light trails show (1.8s, the same frame
  // as the still behind it in homepage.css). The last stretch holds the closing frame.
  const timeline = useTransform(scrollYProgress, [0, 0.9], [0.22, 1]);

  useMotionValueEvent(timeline, "change", (value) => scrubberRef.current?.setProgress(value));

  useEffect(() => {
    if (!videoEl || !wide) return;

    const scrubber = createVideoScrubber(videoEl);
    scrubberRef.current = scrubber;
    const stopPriming = primeVideoOnFirstGesture(videoEl);
    // The video can mount mid-film (anchor jump), so seek to wherever the page already is.
    scrubber.setProgress(timeline.get());

    return () => {
      scrubberRef.current = null;
      scrubber.destroy();
      stopPriming();
    };
  }, [videoEl, wide, timeline]);

  useEffect(() => {
    if (!videoEl || wide || !onScreen) return;
    videoEl.currentTime = 0;
    void videoEl.play().catch(() => {
      /* Autoplay refused (data saver, low power): the first frame stays. */
    });
    return () => videoEl.pause();
  }, [videoEl, wide, onScreen]);

  return (
    <section className="hp-cinema" ref={sectionRef} aria-hidden>
      <div className="hp-cinema-sticky">
        <motion.div
          ref={frameRef}
          className="hp-brand-screen"
          style={wide && !reducedMotion ? { scale, borderRadius: radius } : undefined}
        >
          {near && !reducedMotion ? (
            <StoryScrollVideo ref={setVideoEl} src={VIDEO_SRC} />
          ) : (
            <img src={POSTER_SRC} alt="" loading="lazy" />
          )}
        </motion.div>
      </div>
    </section>
  );
}
