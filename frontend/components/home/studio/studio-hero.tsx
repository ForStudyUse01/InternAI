"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { useInView } from "framer-motion";
import { SCREENS } from "@/components/home/studio/screens";
import { useSectionProgress } from "@/components/home/studio/use-section-progress";
import { BRAND_TAGLINE } from "@/lib/brand";
import { useReducedMotion } from "@/lib/use-reduced-motion";

// three.js loads only in the browser, after the page's text is already readable.
const ChromeMark = dynamic(
  () => import("@/components/landing/3d/ChromeMark/ChromeMark").then((mod) => mod.ChromeMark),
  { ssr: false }
);

const HEADLINE = "The Platform Connecting Talented Interns with Forward-Thinking Companies".split(" ");
const HEADLINE_ACCENT = new Set(["Talented", "Interns"]);

const HIGHLIGHTS = [
  "AI Resume Analysis",
  "Skill Gap Detection",
  "Smart Internship Matching",
  "Personalized Learning Paths"
] as const;

export function StudioHero() {
  return (
    <section id="hero" className="lx-hero lx-night">
      {/* Each word rises out of its own clip; the stagger is pure CSS (.hp-word). */}
      <h1 className="hp-hero-headline">
        {HEADLINE.map((word, index) => (
          <Fragment key={word}>
            <span className="hp-word">
              <span
                className={HEADLINE_ACCENT.has(word) ? "hp-hero-headline-accent" : undefined}
                style={{ "--i": index } as CSSProperties}
              >
                {word}
              </span>
            </span>{" "}
          </Fragment>
        ))}
      </h1>

      <div className="lx-hero-foot">
        <figure className="lx-hero-work">
          <figcaption className="lx-label">Inside the platform</figcaption>
          <Image src={SCREENS.dashboard.src} alt={SCREENS.dashboard.alt} width={720} height={474} sizes="184px" quality={90} loading="eager" />
        </figure>

        <div className="lx-hero-side">
          <p className="lx-mono">{BRAND_TAGLINE} Career acceleration for interns. Smarter hiring for companies.</p>
          <div className="hp-actions">
            <Link href="/auth" className="hp-btn hp-btn-primary">
              Get Started
            </Link>
            <Link href="#how-it-works" className="hp-btn hp-btn-ghost">
              Explore Platform
            </Link>
          </div>
          <ul className="lx-highlights lx-mono" aria-label="Platform highlights">
            {HIGHLIGHTS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// Five curved columns; the outer two are dropped on narrow screens.
const WALL = [
  ["pipeline", "courses", "calendar"],
  ["placement", "matching", "applications"],
  ["track", "post", "support"],
  ["analytics", "dashboard", "certifications"],
  ["company", "interviews", "search"]
] as const;

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Pinned scene: one screen fills the window, falls back into a curved wall of screens,
 * and the chrome mark turns in front of it. CSS does the staging from one --p variable.
 */
export function StudioWall() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useSectionProgress(sectionRef, ["start start", "end end"]);
  const inView = useInView(sectionRef, { margin: "200px 0px" });
  const reducedMotion = useReducedMotion();
  // three.js is the heaviest script on the page, so it waits until the wall is actually scrolled into.
  const reached = useInView(sectionRef, { once: true, amount: 0.05 });
  const [webgl, setWebgl] = useState(false);

  useEffect(() => setWebgl(hasWebGL()), []);

  return (
    <section className="lx-wall lx-night" ref={sectionRef} aria-label="Screens from inside InternAI">
      <div className="lx-wall-sticky">
        <div className="lx-wall-grid" aria-hidden>
          {WALL.map((column, index) => (
            <div className="lx-wall-col" key={column[0]} style={{ "--c": index - 2 } as CSSProperties}>
              {/* Twice over, so a column never runs out while it drifts. */}
              {[...column, ...column].map((name, row) => (
                <Image key={`${name}-${row}`} src={SCREENS[name].src} alt="" width={720} height={474} sizes="(max-width: 767px) 45vw, 30vw" quality={90} />
              ))}
            </div>
          ))}
        </div>
        <Image
          className="lx-wall-lead"
          src={SCREENS.dashboard.src}
          alt={SCREENS.dashboard.alt}
          width={720}
          height={474}
          sizes="80vw"
          quality={90}
          loading="eager"
        />
        <div className="lx-wall-mark" aria-hidden>
          {webgl && reached && <ChromeMark progressRef={progressRef} active={inView} still={reducedMotion} />}
        </div>
      </div>
    </section>
  );
}
