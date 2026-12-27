import { describe, expect, it } from "vitest";
import { knee, routeFraction } from "@/components/home/studio/cyclist";

describe("cycling student", () => {
  it("stays on screen at both ends of the scroll", () => {
    expect(routeFraction(0)).toBeCloseTo(0.08);
    expect(routeFraction(1)).toBeCloseTo(0.92);
  });

  it("keeps both leg bones their length and bends the knee forwards", () => {
    const hip = [47, 43] as const;
    for (let step = 0; step < 12; step++) {
      const angle = (step / 12) * Math.PI * 2;
      const foot = [56 + 9 * Math.cos(angle), 74 + 9 * Math.sin(angle)] as const;
      const [x, y] = knee(hip, foot);
      expect(Math.hypot(x - hip[0], y - hip[1])).toBeCloseTo(22);
      expect(Math.hypot(x - foot[0], y - foot[1])).toBeCloseTo(22);
      expect(x).toBeGreaterThan((hip[0] + foot[0]) / 2);
    }
  });
});
