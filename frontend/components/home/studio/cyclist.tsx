import type { Ref } from "react";

// A student on a bicycle for the "How it works" route. Drawn in a 120 x 100 box, riding to the right.
type Point = readonly [number, number];

const HIP: Point = [47, 43];
const CRANK: Point = [56, 74];
const THIGH = 22;
const SHIN = 22;

/** How far along the route the rider is. Stops short of both ends so they stay on screen. */
export function routeFraction(progress: number): number {
  return 0.08 + Math.min(Math.max(progress * 1.2, 0), 1) * 0.84;
}

/** Where the knee bends (always forwards) for a leg reaching from the hip to a foot. */
export function knee(hip: Point, foot: Point): Point {
  const dx = foot[0] - hip[0];
  const dy = foot[1] - hip[1];
  const reach = Math.min(Math.hypot(dx, dy), THIGH + SHIN - 0.01);
  const along = (THIGH * THIGH - SHIN * SHIN + reach * reach) / (2 * reach);
  const out = Math.sqrt(THIGH * THIGH - along * along);
  const ux = dx / Math.hypot(dx, dy);
  const uy = dy / Math.hypot(dx, dy);
  return [hip[0] + ux * along + uy * out, hip[1] + uy * along - ux * out];
}

function leg(angle: number): string {
  const foot: Point = [CRANK[0] + 9 * Math.cos(angle), CRANK[1] + 9 * Math.sin(angle)];
  const bend = knee(HIP, foot);
  return `M${HIP[0]} ${HIP[1]} L${bend[0].toFixed(1)} ${bend[1].toFixed(1)} L${foot[0].toFixed(1)} ${foot[1].toFixed(1)} h6`;
}

/** Puts the rider on the path at this scroll progress. The rider and path share one positioned box. */
export function rideTo(rider: HTMLElement, path: SVGPathElement, progress: number) {
  const box = rider.parentElement;
  if (!box || !rider.offsetWidth) return; // hidden on narrow screens and with reduced motion

  const length = path.getTotalLength();
  const at = routeFraction(progress) * length;
  // The path's 1000 x 240 box is stretched to the window, so slopes and distances are too.
  const scaleX = box.clientWidth / 1000;
  const scaleY = box.clientHeight / 240;
  // Rest both wheels on the line: they sit 32 of the drawing's 120 units either side of the middle.
  const half = (rider.offsetWidth * (32 / 120)) / scaleX;
  const rear = path.getPointAtLength(at - half);
  const front = path.getPointAtLength(at + half);
  const tilt = Math.atan2((front.y - rear.y) * scaleY, (front.x - rear.x) * scaleX);

  rider.style.left = `${(rear.x + front.x) / 20}%`;
  rider.style.top = `${(rear.y + front.y) / 4.8}%`;
  rider.style.transform = `translate(-50%, -94%) rotate(${tilt}rad)`;

  // Wheels roll by the distance covered; the pedals turn more slowly, like a geared bike.
  const roll = (at * scaleX) / (rider.offsetWidth * (20 / 120));
  rider.querySelectorAll("[data-wheel]").forEach((wheel) => {
    wheel.setAttribute("transform", `rotate(${((roll * 180) / Math.PI) % 360} ${wheel.getAttribute("data-wheel")} 74)`);
  });
  rider.querySelector("[data-leg='near']")?.setAttribute("d", leg(roll / 2.4));
  rider.querySelector("[data-leg='far']")?.setAttribute("d", leg(roll / 2.4 + Math.PI));
}

function Wheel({ x }: { x: number }) {
  return (
    <g>
      <circle cx={x} cy={74} r={20} />
      <g data-wheel={x} opacity={0.55} strokeWidth={1}>
        <path d={`M${x - 20} 74h40M${x} 54v40M${x - 14} 60l28 28M${x + 14} 60l-28 28`} />
      </g>
    </g>
  );
}

/** Drawn upright, then leant along the torso so it sits flat on the student's back. */
function Backpack() {
  return (
    <g transform="translate(52 27) rotate(46)" fill="var(--hp-accent)" style={{ stroke: "var(--hp-bg)" }} strokeWidth={0.9}>
      <path d="M-3-11q3-5 6 0" fill="none" stroke="var(--hp-accent)" strokeWidth={1.8} />
      {/* main compartment with a rounded top, then the front pocket */}
      <path d="M-7 9V-4Q-7-11 0-11T7-4V9Q7 12 4 12H-4Q-7 12-7 9Z" />
      <rect x={-10.5} y={0} width={7} height={10.5} rx={2.5} />
      <path d="M-7-3.5Q0-6 7-3.5M-10.5 3.5h7" fill="none" />
    </g>
  );
}

export function Cyclist({ ref }: { ref: Ref<HTMLDivElement> }) {
  return (
    <div className="lx-route-rider" ref={ref} aria-hidden>
      <svg viewBox="0 0 120 100" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        <path data-leg="far" d={leg(Math.PI)} opacity={0.4} strokeWidth={4} />
        <Wheel x={28} />
        <Wheel x={92} />
        {/* frame, saddle and handlebar */}
        <path d="M28 74H56L46 49H80L56 74M28 74L46 49M46 49l-1-4M40 45h11M92 74L80 49l-1-7h9" />
        <circle cx={56} cy={74} r={4} />
        <Backpack />
        {/* torso, shoulder strap over it, arm, head and graduation cap */}
        <path d="M47 43L66 25" strokeWidth={7} />
        <path d="M59 22Q67 27 61 36" stroke="var(--hp-accent)" strokeWidth={2.2} />
        <path d="M65 27L72 41L84 42" strokeWidth={3.6} />
        <circle cx={72} cy={15} r={8} fill="currentColor" stroke="none" />
        <path d="M61 8L73 3L85 8L73 12Z" fill="var(--hp-accent)" stroke="none" />
        <path d="M63 9v8" stroke="var(--hp-accent)" strokeWidth={1.6} />
        <path data-leg="near" d={leg(0)} strokeWidth={4} />
      </svg>
    </div>
  );
}
