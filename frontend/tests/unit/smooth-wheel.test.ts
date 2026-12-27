import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { approach, attachSmoothWheel } from "@/lib/landing/smooth-wheel";

describe("approach", () => {
  it("covers the same distance however the time is sliced", () => {
    expect(approach(approach(0, 1000, 0.05), 1000, 0.05)).toBeCloseTo(approach(0, 1000, 0.1), 6);
  });

  it("lands exactly on the target", () => {
    expect(approach(999.8, 1000, 0.016)).toBe(1000);
  });
});

describe("attachSmoothWheel", () => {
  let y = 0;
  let detach: () => void;

  beforeEach(() => {
    vi.useFakeTimers();
    y = 0;
    Object.defineProperty(window, "scrollY", { configurable: true, get: () => y });
    Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: 5000 });
    window.scrollTo = ((options: ScrollToOptions) => {
      y = options.top ?? 0;
    }) as typeof window.scrollTo;
    detach = attachSmoothWheel();
  });

  afterEach(() => {
    detach();
    vi.useRealTimers();
  });

  const wheel = (init: WheelEventInit) => {
    const event = new WheelEvent("wheel", { bubbles: true, cancelable: true, ...init });
    document.body.dispatchEvent(event);
    return event;
  };

  it("glides to where the wheel asked", () => {
    expect(wheel({ deltaY: 300 }).defaultPrevented).toBe(true);
    vi.advanceTimersByTime(100);
    expect(y).toBeGreaterThan(0);
    expect(y).toBeLessThan(300);
    vi.advanceTimersByTime(3000);
    expect(y).toBe(300);
  });

  it("leaves zoom and sideways gestures to the browser", () => {
    expect(wheel({ deltaY: 300, ctrlKey: true }).defaultPrevented).toBe(false);
    expect(wheel({ deltaX: 300, deltaY: 10 }).defaultPrevented).toBe(false);
  });

  it("gives way when something else scrolls the page", () => {
    wheel({ deltaY: 300 });
    vi.advanceTimersByTime(100);
    y = 1200;
    vi.advanceTimersByTime(3000);
    expect(y).toBe(1200);
  });
});
