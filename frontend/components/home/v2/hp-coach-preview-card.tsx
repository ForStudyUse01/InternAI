"use client";

import { Fragment, memo, useRef, type CSSProperties } from "react";
import { useInView, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";

const DEFAULT_ALIGNMENT_SCORE = 78;
const QUOTE_REST =
  "aligned with Data Analyst roles. Improving SQL and Power BI can significantly increase matching opportunities.";

type HpCoachPreviewCardProps = {
  score?: number;
};

export const HpCoachPreviewCard = memo(function HpCoachPreviewCard({
  score = DEFAULT_ALIGNMENT_SCORE
}: HpCoachPreviewCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: false, amount: 0.2 });
  const reducedMotion = useReducedMotion();
  const glowActive = isInView && !reducedMotion;
  const label = `${score}%`;
  const words = ["You", "are", label, ...QUOTE_REST.split(" ")];

  // The sentence lights up word by word as it crosses the screen. One CSS variable drives
  // every word (see .hp-lit), so scrolling never re-renders React.
  const quoteRef = useRef<HTMLQuoteElement>(null);
  const { scrollYProgress } = useScroll({ target: quoteRef, offset: ["start 0.9", "end 0.45"] });
  useMotionValueEvent(scrollYProgress, "change", (value) =>
    quoteRef.current?.style.setProperty("--p", String(value))
  );

  return (
    <div ref={containerRef} className="hp-coach">
      <p className="hp-coach-tag">Insight · Data Analyst track</p>
      <blockquote
        ref={quoteRef}
        className="hp-coach-quote"
        style={{ "--n": words.length + 1 } as CSSProperties}
      >
        {words.map((word, index) => (
          <Fragment key={index}>
            <span className="hp-lit" style={{ "--i": index } as CSSProperties}>
              {word === label ? <strong>{word}</strong> : word}
            </span>{" "}
          </Fragment>
        ))}
      </blockquote>
      <div className="hp-coach-metric">
        <strong>{label}</strong>
        <span>role alignment</span>
      </div>
      <div
        className="hp-coach-bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
        aria-label="Role alignment score"
        style={{ "--hp-progress": `${score}%` } as React.CSSProperties}
      >
        <span className={`hp-coach-bar-fill${glowActive ? " hp-coach-bar-fill--active" : ""}`}>
          <span className="hp-coach-bar-glow" aria-hidden />
        </span>
      </div>
    </div>
  );
});
