import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ScrollReveal } from "@/components/animations/ScrollReveal";

const motionPreference = vi.hoisted(() => ({ reduced: false }));

vi.mock("framer-motion", async (importOriginal) => ({
  ...(await importOriginal<typeof import("framer-motion")>()),
  useReducedMotion: () => motionPreference.reduced
}));

// The server cannot know the OS motion setting, so the markup must not depend on it (B-004).
describe("ScrollReveal first render", () => {
  for (const variant of ["fade-up", "slide-right", "stagger-children"] as const) {
    it(`matches with and without reduced motion (${variant})`, () => {
      const render = (reduced: boolean) => {
        motionPreference.reduced = reduced;
        return renderToString(
          <ScrollReveal variant={variant}>
            <span>content</span>
          </ScrollReveal>
        );
      };

      expect(render(true)).toBe(render(false));
    });
  }
});
