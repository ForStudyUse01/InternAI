"use client";

import { useRef, type RefObject } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";

type Offset = NonNullable<Parameters<typeof useScroll>[0]>["offset"];

/**
 * Writes how far a section has been scrolled (0 to 1) to its --p CSS variable and to the
 * returned ref. CSS and the 3D loop read it, so scrolling never re-renders React.
 */
export function useSectionProgress(
  ref: RefObject<HTMLElement | null>,
  offset: Offset,
  onChange?: (progress: number) => void
) {
  const progressRef = useRef(0);
  const { scrollYProgress } = useScroll({ target: ref, offset });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    progressRef.current = value;
    ref.current?.style.setProperty("--p", value.toFixed(4));
    onChange?.(value);
  });

  return progressRef;
}
