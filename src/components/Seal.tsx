// A coin's seal: its ML-DSA-65 signature drawn byte by byte as a lattice. Every launch has its own,
// because every signature is different. Part of the PQ module (FEATURES.pq).

import { useEffect, useRef } from "react";
import { hexToBytes } from "@noble/hashes/utils.js";
import { themeColor } from "../lib/themes";
import "../brand/signed.css"; // seals and the signed-twice styles (PQ module)

type Props = {
  signature: string; // hex
  size: number; // css px
  grid?: number; // cells per side
  hole?: number; // share of the size kept empty in the middle (for the coin's image), 0 for none
  animate?: boolean; // print the cells in, diagonal by diagonal
  className?: string;
};

export function Seal({ signature, size, grid = 38, hole = 0.34, animate = false, className = "" }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv || !signature) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(size * dpr);
    cv.height = Math.round(size * dpr);
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let bytes: Uint8Array;
    try {
      bytes = hexToBytes(signature);
    } catch {
      return;
    }
    const brand = themeColor("--brand");
    const hi = themeColor("--accent3");
    const mid = themeColor("--accent");
    const cell = size / grid;
    const c = (grid - 1) / 2;
    const r0 = (hole * grid) / 2;

    // One cell per signature byte, skipping the hole. Strong bytes are drawn brighter and fuller.
    const cells: { x: number; y: number; v: number; d: number }[] = [];
    let k = 0;
    for (let y = 0; y < grid; y++)
      for (let x = 0; x < grid; x++) {
        const dist = Math.hypot(x - c, y - c);
        if (hole > 0 && dist < r0) continue;
        if (dist > c + 0.35) continue;
        const v = bytes[k++ % bytes.length];
        cells.push({ x, y, v, d: x + y });
      }

    const draw = (upTo: number) => {
      ctx.clearRect(0, 0, size, size);
      for (const p of cells) {
        if (p.d > upTo) continue;
        if (p.v < 72) continue;
        const t = (p.v - 72) / 183;
        const r = cell * (0.16 + 0.24 * t);
        ctx.globalAlpha = 0.22 + 0.78 * t * t;
        ctx.fillStyle = p.v > 238 ? hi : p.v > 160 ? mid : brand;
        ctx.beginPath();
        ctx.arc(p.x * cell + cell / 2, p.y * cell + cell / 2, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = mid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - 0.75, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (hole > 0) {
        ctx.strokeStyle = mid;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, r0 * cell - cell * 0.6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate || reduce) {
      draw(Infinity);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const total = grid * 2;
    const step = () => {
      const f = Math.min(1, (performance.now() - t0) / 700);
      draw(f * total);
      if (f < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [signature, size, grid, hole, animate]);

  return <canvas ref={ref} className={`seal ${className}`} style={{ width: size, height: size }} aria-hidden="true" />;
}
