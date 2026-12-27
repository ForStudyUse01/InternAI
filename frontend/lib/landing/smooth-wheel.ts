/**
 * Eased wheel scrolling for the landing page: each wheel tick moves a target and the page glides
 * to it. The page still scrolls natively, so sticky panels and scroll-linked motion keep working.
 * Touch, keyboard, scrollbar and zoom are left to the browser.
 */

/** Per second. Higher follows the wheel more tightly, lower glides longer. */
const STIFFNESS = 14;

/** One step of frame-rate independent easing; lands exactly once within half a pixel. */
export function approach(current: number, target: number, seconds: number): number {
  const next = current + (target - current) * (1 - Math.exp(-STIFFNESS * seconds));
  return Math.abs(target - next) < 0.5 ? target : next;
}

/** True when something between the pointer and the page can take this scroll itself. */
function scrollsInside(start: EventTarget | null, delta: number): boolean {
  let node = start instanceof Element ? start : null;
  while (node && node !== document.body && node !== document.documentElement) {
    const scrollable = /(auto|scroll)/.test(getComputedStyle(node).overflowY);
    const room = delta < 0 ? node.scrollTop > 0 : node.scrollTop + node.clientHeight < node.scrollHeight - 1;
    if (scrollable && room) return true;
    node = node.parentElement;
  }
  return false;
}

export function attachSmoothWheel(): () => void {
  let target = 0;
  let current = 0;
  let last = 0;
  let frame = 0;

  const stop = () => {
    window.cancelAnimationFrame(frame);
    frame = 0;
  };

  const step = (now: number) => {
    // Something else moved the page (scrollbar, a script): give way.
    if (Math.abs(window.scrollY - current) > 2) return stop();
    current = approach(current, target, last ? Math.min((now - last) / 1000, 0.05) : 1 / 60);
    last = now;
    window.scrollTo({ top: current, behavior: "instant" });
    frame = current === target ? 0 : window.requestAnimationFrame(step);
  };

  const onWheel = (event: WheelEvent) => {
    if (event.defaultPrevented || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    if (document.body.style.overflow === "hidden" || scrollsInside(event.target, event.deltaY)) return;
    event.preventDefault();
    if (!frame) {
      target = current = window.scrollY;
      last = 0;
      frame = window.requestAnimationFrame(step);
    }
    const unit = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? window.innerHeight : 1;
    const end = document.documentElement.scrollHeight - window.innerHeight;
    target = Math.min(Math.max(target + event.deltaY * unit, 0), end);
  };

  window.addEventListener("wheel", onWheel, { passive: false });
  // A click or key press may start its own scroll (anchor link, page down); never fight it.
  window.addEventListener("pointerdown", stop, { passive: true });
  window.addEventListener("keydown", stop);

  return () => {
    stop();
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("pointerdown", stop);
    window.removeEventListener("keydown", stop);
  };
}
