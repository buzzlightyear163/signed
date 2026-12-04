import { useId } from "react";

// The logo, drawn in a 64×64 viewBox with 2–4 shapes that say the narrative.
// Colors only as style={{ fill: "var(--brand)" }} (SVG attributes can't read CSS variables).
// Keep data-mark on the <svg>: the favicon, mark-512.png and the 3D coin face are made from it.
//
// SIGNED: a lattice of points (ML-DSA-65) with one signature stroke through it (the curve, Ed25519). Two signatures, one mark.
export function Mark({ size = 28, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const pts = [17, 32, 47];
  return (
    <svg data-mark className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--accent)" }} />
          <stop offset="1" style={{ stopColor: "var(--brand2)" }} />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="16" fill={`url(#s${id})`} />
      {pts.map((y) =>
        pts.map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.6" style={{ fill: "var(--bg)" }} opacity={0.5} />),
      )}
      <path d="M10 49c9 0 13-6 17-14s9-14 15-12c5 2 1 10-5 11" style={{ stroke: "var(--bg)" }} strokeWidth="4.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
