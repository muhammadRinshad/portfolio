"use client";

import { useEffect, useRef } from "react";

const SRC = "/design/portrait-colour.webp";
const RADIUS = 58; // visible head radius in CSS px (≈116 px wide)
const SPACING = 5; // a trail drop every N px of travel
const LIFE = 650; // ms a trail drop takes to shrink away
const MAX_DROPS = 90;
const EASE = 0.16; // how loosely the liquid follows the cursor
const MASK_SCALE = 0.5; // mask resolution relative to the canvas
const MAX_DPR = 1.5;

type Drop = { x: number; y: number; r: number; born: number };

// Satellites that orbit the head so the liquid never settles into a circle:
// [size, orbit distance, orbit speed, wobble speed, phase] (sizes/distances × RADIUS)
const LOBES: [number, number, number, number, number][] = [
    [0.62, 0.62, 0.9, 1.7, 0],
    [0.55, 0.7, -1.2, 2.3, 1.9],
    [0.5, 0.58, 1.5, 1.3, 3.6],
    [0.46, 0.78, -0.7, 2.9, 5.1],
    [0.4, 0.66, 2.1, 1.9, 2.7],
];

/**
 * Desktop-only hero portrait effect: a liquid (metaball) blob follows the
 * cursor and reveals the colour illustration, leaving a tapering trail
 * that pinches off.
 */
export default function PortraitReveal({ children }: { children: React.ReactNode }) {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        const section = canvas?.closest("section");
        if (!canvas || !section) return;

        const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
        const still = window.matchMedia("(prefers-reduced-motion: reduce)");
        const enabled = () => fine.matches && !still.matches && window.innerWidth >= 1024;

        const ctx = canvas.getContext("2d");
        const mask = document.createElement("canvas");
        const mctx = mask.getContext("2d", { willReadFrequently: true });
        if (!ctx || !mctx) return;

        const img = new Image();
        img.decoding = "async";
        let ready = false;
        img.onload = () => { ready = true; };
        img.src = SRC;

        let dpr = 1;
        const size = () => {
            const w = canvas.offsetWidth, h = canvas.offsetHeight;
            dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
            canvas.width = Math.max(1, Math.round(w * dpr));
            canvas.height = Math.max(1, Math.round(h * dpr));
            mask.width = Math.max(1, Math.round(w * MASK_SCALE));
            mask.height = Math.max(1, Math.round(h * MASK_SCALE));
        };
        size();

        // cursor target and eased head, in canvas CSS px
        let tx = 0, ty = 0, ex = 0, ey = 0, headR = 0;
        let inside = false, travel = 0;
        const drops: Drop[] = [];
        let raf = 0;

        const blob = (x: number, y: number, r: number) => {
            // soft field drop; the threshold below turns overlaps into liquid
            const s = MASK_SCALE, cx = x * s, cy = y * s, rr = r * 2 * s;
            if (rr < 0.5) return;
            const g = mctx.createRadialGradient(cx, cy, 0, cx, cy, rr);
            g.addColorStop(0, "rgba(0,0,0,1)");
            g.addColorStop(1, "rgba(0,0,0,0)");
            mctx.fillStyle = g;
            mctx.beginPath();
            mctx.arc(cx, cy, rr, 0, Math.PI * 2);
            mctx.fill();
        };

        const frame = (now: number) => {
            raf = 0;

            // liquid head + trail
            const ox = ex, oy = ey;
            ex += (tx - ex) * EASE;
            ey += (ty - ey) * EASE;
            headR += ((inside ? RADIUS : 0) - headR) * (inside ? 0.14 : 0.1);
            if (headR < 0.5 && !inside) headR = 0;

            if (inside) {
                travel += Math.hypot(ex - ox, ey - oy);
                while (travel >= SPACING) {
                    travel -= SPACING;
                    const f = 1 - travel / Math.max(1, Math.hypot(ex - ox, ey - oy));
                    drops.push({ x: ox + (ex - ox) * f, y: oy + (ey - oy) * f, r: RADIUS * 0.82, born: now });
                }
                if (drops.length > MAX_DROPS) drops.splice(0, drops.length - MAX_DROPS);
            }
            while (drops.length && now - drops[0].born > LIFE) drops.shift();

            mctx.globalCompositeOperation = "source-over";
            mctx.clearRect(0, 0, mask.width, mask.height);
            mctx.globalCompositeOperation = "lighter";
            for (const d of drops) {
                const k = 1 - (now - d.born) / LIFE;
                blob(d.x, d.y, d.r * k * k * (3 - 2 * k)); // eased shrink
            }
            if (headR > 0) {
                // a living, morphing head: a core plus orbiting lobes whose
                // distance breathes, so the outline keeps flowing even at rest
                const t = now / 1000;
                const k = headR / RADIUS;
                blob(ex, ey, headR * (0.72 + 0.06 * Math.sin(t * 2.2)));
                for (const [sz, dist, spd, wob, ph] of LOBES) {
                    const a = t * spd + ph;
                    const d = RADIUS * k * dist * (0.75 + 0.35 * Math.sin(t * wob + ph * 1.3));
                    blob(ex + Math.cos(a) * d, ey + Math.sin(a) * d * 0.9, RADIUS * k * sz * (0.85 + 0.2 * Math.sin(t * wob * 1.4 + ph)));
                }
            }

            // threshold the field into a crisp, antialiased liquid edge
            const live = headR > 0 || drops.length > 0;
            if (live) {
                const id = mctx.getImageData(0, 0, mask.width, mask.height);
                const a = id.data;
                for (let i = 3; i < a.length; i += 4) {
                    const v = a[i];
                    a[i] = v <= 118 ? 0 : v >= 138 ? 255 : ((v - 118) / 20) * 255;
                }
                mctx.putImageData(id, 0, 0);
            }

            ctx.globalCompositeOperation = "source-over";
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            if (live && ready) {
                ctx.imageSmoothingEnabled = true;
                ctx.drawImage(mask, 0, 0, canvas.width, canvas.height);
                ctx.globalCompositeOperation = "source-in";
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                ctx.globalCompositeOperation = "source-over";
            }

            if (inside || live) raf = requestAnimationFrame(frame);
        };

        const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

        const onMove = (e: MouseEvent) => {
            if (!enabled() || window.scrollY > 40) { inside = false; kick(); return; }
            // reveal only near the portrait
            const r = canvas.getBoundingClientRect();
            tx = e.clientX - r.left;
            ty = e.clientY - r.top;
            const near = tx > -RADIUS && ty > -RADIUS && tx < r.width + RADIUS && ty < r.height + RADIUS;
            if (near && !inside && headR === 0 && drops.length === 0) { ex = tx; ey = ty; }
            inside = near;
            kick();
        };
        const onLeave = () => { inside = false; kick(); };
        const onScroll = () => { if (window.scrollY > 40 && inside) onLeave(); };

        const ro = new ResizeObserver(() => { size(); kick(); });
        ro.observe(canvas);
        section.addEventListener("mousemove", onMove);
        section.addEventListener("mouseleave", onLeave);
        window.addEventListener("scroll", onScroll, { passive: true });

        return () => {
            cancelAnimationFrame(raf);
            ro.disconnect();
            section.removeEventListener("mousemove", onMove);
            section.removeEventListener("mouseleave", onLeave);
            window.removeEventListener("scroll", onScroll);
        };
    }, []);

    return (
        <div className="absolute inset-0">
            {children}
            <canvas
                ref={ref}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
            />
        </div>
    );
}
