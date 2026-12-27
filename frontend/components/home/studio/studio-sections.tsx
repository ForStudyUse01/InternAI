"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AiCareerCoachPreviewCard } from "@/components/home/v2/ai-career-coach-preview-card";
import { HpCoachPreviewCard } from "@/components/home/v2/hp-coach-preview-card";
import { Cyclist, rideTo } from "@/components/home/studio/cyclist";
import { SCREENS } from "@/components/home/studio/screens";
import { useSectionProgress } from "@/components/home/studio/use-section-progress";
import { SmartAuthLink } from "@/components/navigation/smart-auth-link";
import { BRAND_NAME } from "@/lib/brand";

export function StudioStatement() {
  return (
    <section id="coach" className="lx-statement lx-paper">
      <h2 className="lx-label">Career intelligence preview</h2>
      <div className="lx-statement-grid">
        <div className="lx-night lx-statement-card">
          <AiCareerCoachPreviewCard />
        </div>
        <HpCoachPreviewCard score={78} />
      </div>
    </section>
  );
}

const CAPABILITIES = [
  {
    title: "Resume Intelligence",
    description: "ATS-aware scoring and recruiter-ready insights.",
    tags: ["Resume upload", "Resume score", "ATS score"],
    screen: SCREENS.placement
  },
  {
    title: "Skill Gap Analysis",
    description: "Targeted gaps mapped to role requirements.",
    tags: ["Skill gap report", "Progress tracking", "Placement hub"],
    screen: SCREENS.track
  },
  {
    title: "Smart Internship Matching",
    description: "AI-ranked opportunities aligned to your profile.",
    tags: ["Recommended", "Search", "Saved"],
    screen: SCREENS.search
  },
  {
    title: "Learning Recommendations",
    description: "Curated paths to close gaps faster.",
    tags: ["Courses", "Certifications", "Mock interviews", "Mock tests"],
    screen: SCREENS.courses
  }
] as const;

const two = (index: number) => String(index + 1).padStart(2, "0");

/** One giant title per capability. Pinned and swapped by scroll on wide screens, a plain list otherwise. */
export function StudioServices() {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useSectionProgress(sectionRef, ["start start", "end end"], (progress) =>
    setActive(Math.min(CAPABILITIES.length - 1, Math.floor(progress * CAPABILITIES.length)))
  );

  return (
    <section id="capabilities" className="lx-services lx-night" ref={sectionRef}>
      <div className="lx-services-sticky">
        <h2 className="lx-label">Platform capabilities</h2>
        <ol className="lx-service-list">
          {CAPABILITIES.map((capability, index) => (
            <li className="lx-service" key={capability.title} data-on={index === active || undefined}>
              <Image
                className="lx-service-screen"
                src={capability.screen.src}
                alt={capability.screen.alt}
                width={720}
                height={474}
                sizes="(max-width: 767px) 90vw, 44vw"
                quality={90}
              />
              <h3 className="lx-giant">{capability.title}</h3>
              <div className="lx-service-foot">
                <p className="lx-mono">{capability.description}</p>
                <ul className="lx-tags lx-mono">
                  {capability.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
        <ol className="lx-service-index lx-mono" aria-hidden>
          {CAPABILITIES.map((capability, index) => (
            <li key={capability.title} data-on={index === active || undefined}>
              <span>{two(index)}</span> {capability.title}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const STEPS = [
  { label: "Upload Resume", detail: "ATS-aware scoring and recruiter-ready insights." },
  { label: "Analyze Skills", detail: "Targeted gaps mapped to role requirements." },
  { label: "Match Opportunities", detail: "AI-ranked opportunities aligned to your profile." }
] as const;

const ROUTE = "M-20 200 C 90 190, 110 60, 200 60 S 400 190, 520 170 S 720 20, 860 40 S 990 90, 1020 70";

/** The three steps as stops on one drawn line, with a student cycling along it. */
export function StudioRoute() {
  const sectionRef = useRef<HTMLElement>(null);
  const riderRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const place = (progress: number) => {
    if (riderRef.current && pathRef.current) rideTo(riderRef.current, pathRef.current, progress);
  };
  const progressRef = useSectionProgress(sectionRef, ["start start", "end end"], place);

  // Scrolling moves the rider; this places it on load and after the window changes size.
  useEffect(() => {
    const settle = () => place(progressRef.current);
    settle();
    window.addEventListener("resize", settle);
    return () => window.removeEventListener("resize", settle);
  });

  return (
    <section id="how-it-works" className="lx-route lx-night" ref={sectionRef}>
      <div className="lx-route-sticky">
        <h2 className="lx-display">How {BRAND_NAME} works</h2>
        <div className="lx-route-line" aria-hidden>
          <svg viewBox="0 0 1000 240" preserveAspectRatio="none">
            <path className="lx-route-track" d={ROUTE} ref={pathRef} />
            <path className="lx-route-drawn" pathLength={1} d={ROUTE} />
          </svg>
          <Cyclist ref={riderRef} />
        </div>
        <ol className="lx-route-steps">
          {STEPS.map((step, index) => (
            <li key={step.label} style={{ "--i": index } as CSSProperties}>
              <span className="lx-label">{two(index)}</span>
              <h3>{step.label}</h3>
              <p>{step.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const AUDIENCE_COLUMNS = [
  [SCREENS.applications, SCREENS.calendar, SCREENS.interviews, SCREENS.certifications],
  [SCREENS.company, SCREENS.pipeline, SCREENS.analytics, SCREENS.matching]
];

export function StudioAudience() {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionProgress(sectionRef, ["start end", "end start"]);

  return (
    <section id="audience" className="lx-audience lx-paper" ref={sectionRef}>
      <div className="lx-audience-copy">
        <h2 className="lx-display">For students &amp; companies</h2>

        <div className="lx-audience-panel">
          <h3>Students</h3>
          <ul className="hp-list">
            <li>Improve resume</li>
            <li>Find internships</li>
            <li>Learn relevant skills</li>
          </ul>
          <SmartAuthLink intendedRole="intern" className="hp-btn hp-btn-primary">
            For Students
          </SmartAuthLink>
        </div>

        <div className="lx-audience-panel">
          <h3>Companies</h3>
          <ul className="hp-list">
            <li>Discover candidates</li>
            <li>Evaluate skills</li>
            <li>Hire faster</li>
          </ul>
          <SmartAuthLink intendedRole="company" className="hp-btn hp-btn-primary">
            For Companies
          </SmartAuthLink>
        </div>
      </div>

      <div className="lx-audience-cols" aria-hidden>
        {AUDIENCE_COLUMNS.map((column, index) => (
          <div className="lx-audience-col" key={column[0].src} style={{ "--v": index === 0 ? -1 : 1 } as CSSProperties}>
            {column.map((screen) => (
              <Image key={screen.src} src={screen.src} alt="" width={720} height={474} sizes="(max-width: 1023px) 45vw, 24vw" quality={90} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

export function StudioCta() {
  return (
    <section className="lx-cta lx-night">
      <h2 className="lx-display">Ready to accelerate your career?</h2>
      <div className="hp-actions">
        <Link href="/auth" className="hp-btn hp-btn-primary hp-btn-lg">
          Start Free
        </Link>
        <Link href="#capabilities" className="hp-btn hp-btn-ghost hp-btn-lg">
          Learn More
        </Link>
      </div>
      <p className="lx-wordmark" aria-hidden>
        {BRAND_NAME}
      </p>
    </section>
  );
}
