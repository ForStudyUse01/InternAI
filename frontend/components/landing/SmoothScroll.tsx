"use client";

import { useEffect } from "react";
import { attachSmoothWheel } from "@/lib/landing/smooth-wheel";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** Eased wheel scrolling while this component is mounted (the landing page only). */
export function SmoothScroll() {
  const reducedMotion = useReducedMotion();

  useEffect(() => (reducedMotion ? undefined : attachSmoothWheel()), [reducedMotion]);

  return null;
}
