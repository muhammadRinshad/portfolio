"use client";

import { useEffect, useRef } from "react";

/*
 * Hero dots, drawn to fit the hero at any size.
 *  - Clouds: the design's dot pattern with its empty gaps filled in, stored as a small density
 *    map (one pixel per 16 px grid cell, brightness = dot size). It is stretched over the hero,
 *    but the dots keep the design's 16 px grid and stay round.
 *  - Gaps: measured live around every element marked data-dots-clear (name, tags, nav), and
 *    data-dots-clear="head" (a circle around the portrait's head), so the clear space around
 *    them matches the design at any height.
 *  - Desktop only: dots near the cursor drift a little away from it, and green (#60C85D)
 *    rings keep widening out from it, one after another. Dot sizes never change.
 */
const GRID = 16;
const COLOR = "rgba(26, 26, 29, 0.14)";
const MAPS = {
    web: { src: "/design/dots-clouds.png", maxR: 3.5 },
    phone: { src: "/design/dots-clouds-mobile.png", maxR: 3 },
};
const PAD = 20;   // fully clear space around an element
const FADE = 56;  // then dots grow back over this distance
// Cursor effect (desktop only)
const REACH = 150;       // steady drift area around the cursor
const PUSH = 2.5;        // steady drift away from the cursor, in px
const GREEN = "96, 200, 93"; // #60C85D
const WAVE_MAX = 420;    // how wide a ring gets before it's gone
const WAVE_MS = 3600;    // time for one ring to go from the cursor to WAVE_MAX
const WAVES = 2;         // rings in flight: a new one starts halfway through the last
const WAVE_BAND = 44;    // ring thickness, in px
const WAVE_PUSH = 5;     // dots move out this far as a ring passes, in px
const GREEN_BINS = 8;

const smooth = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));

type Clear = { kind: "rect"; l: number; t: number; r: number; b: number } | { kind: "circle"; x: number; y: number; r0: number; r1: number };

/** How much of a dot survives at (x, y): 0 next to an element, 1 well away from all of them. */
function keep(clears: Clear[], x: number, y: number) {
    let k = 1;
    for (const c of clears) {
        let f: number;
        if (c.kind === "rect") {
            const dx = Math.max(c.l - x, 0, x - c.r);
            const dy = Math.max(c.t - y, 0, y - c.b);
            f = smooth((Math.hypot(dx, dy) - PAD) / FADE);
        } else {
            f = smooth((Math.hypot(x - c.x, y - c.y) - c.r0) / (c.r1 - c.r0));
        }
        if (f < k) k = f;
        if (k === 0) break;
    }
    return k;
}

type Map = { w: number; h: number; data: Uint8ClampedArray };

function loadMap(src: string): Promise<Map> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const c = document.createElement("canvas");
            c.width = img.width;
            c.height = img.height;
            const ctx = c.getContext("2d", { willReadFrequently: true })!;
            ctx.drawImage(img, 0, 0);
            resolve({ w: img.width, h: img.height, data: ctx.getImageData(0, 0, img.width, img.height).data });
        };
        img.onerror = reject;
        img.src = src;
    });
}

/** Map value (0..1) at a point given in map cells, smoothly between cells. */
function sample(m: Map, u: number, v: number) {
    const x = Math.max(0, Math.min(m.w - 1, u - 0.5));
    const y = Math.max(0, Math.min(m.h - 1, v - 0.5));
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.min(m.w - 1, x0 + 1), y1 = Math.min(m.h - 1, y0 + 1);
    const fx = x - x0, fy = y - y0;
    const at = (xx: number, yy: number) => m.data[(yy * m.w + xx) * 4] / 255;
    const top = at(x0, y0) * (1 - fx) + at(x1, y0) * fx;
    const bot = at(x0, y1) * (1 - fx) + at(x1, y1) * fx;
    return top * (1 - fy) + bot * fy;
}

export default function HeroDots({ className = "" }: { className?: string }) {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const cv = ref.current;
        const box = cv?.parentElement;
        const hero = box?.closest("section");
        if (!cv || !box || !hero) return;
        const cache: Partial<Record<keyof typeof MAPS, Promise<Map>>> = {};
        let alive = true;

        // One entry per grid dot: position, resting radius, and how far it is from the text (0..1).
        let xs = new Float32Array(0), ys = new Float32Array(0), base = new Float32Array(0), kp = new Float32Array(0);
        let W = 0, H = 0, maxR = 3.5, tracking = false;
        const ctx = cv.getContext("2d")!;

        // Cursor: where it is (target), where the effect is (eased toward it), and how strong (0..1).
        const cur = { tx: 0, ty: 0, x: 0, y: 0, s: 0, on: false };
        let raf = 0;

        const paint = (now = performance.now()) => {
            ctx.clearRect(0, 0, W, H);
            ctx.fillStyle = COLOR;
            ctx.beginPath();
            const active = cur.s > 0.001;
            const reach = Math.max(REACH, WAVE_MAX + WAVE_BAND);
            const R2 = reach * reach;
            // Rings: each starts at the cursor, widens to WAVE_MAX and fades; the next follows.
            const rings: { r: number; k: number }[] = [];
            for (let w = 0; w < WAVES; w++) {
                const ph = (now / WAVE_MS + w / WAVES) % 1;
                // fades in just after it starts, then out as it widens
                rings.push({ r: ph * WAVE_MAX, k: smooth(ph / 0.12) * (1 - ph) });
            }
            const bins: Path2D[] = [];
            for (let i = 0; i < xs.length; i++) {
                const r = base[i];
                if (r < 0.35) continue;
                let x = xs[i], y = ys[i];
                if (active) {
                    const dx = x - cur.x, dy = y - cur.y;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < R2 && d2 > 0.01) {
                        // dots drift a little away from the cursor, and further as a ring passes;
                        // their size never changes
                        const d = Math.sqrt(d2);
                        let wave = 0;
                        for (const ring of rings) wave += smooth(1 - Math.abs(d - ring.r) / WAVE_BAND) * ring.k;
                        wave = Math.min(1, wave) * cur.s;
                        const push = smooth(1 - d / REACH) * cur.s * PUSH + wave * WAVE_PUSH;
                        x += (dx / d) * push;
                        y += (dy / d) * push;
                        // green on the rings, plus a soft glow right at the cursor; grouped into a
                        // few strengths to draw fast
                        const g = Math.min(1, wave + smooth(1 - d / 60) * 0.5 * cur.s);
                        if (g > 0.04) {
                            const bin = Math.min(GREEN_BINS - 1, Math.floor(g * GREEN_BINS));
                            (bins[bin] ??= new Path2D()).moveTo(x + r, y);
                            bins[bin].arc(x, y, r, 0, Math.PI * 2);
                        }
                    }
                }
                ctx.moveTo(x + r, y);
                ctx.arc(x, y, r, 0, Math.PI * 2);
            }
            ctx.fill();
            bins.forEach((p, i) => {
                if (!p) return;
                ctx.fillStyle = `rgba(${GREEN}, ${((i + 1) / GREEN_BINS).toFixed(3)})`;
                ctx.fill(p);
            });
        };

        const tick = (now: number) => {
            raf = 0;
            cur.x += (cur.tx - cur.x) * 0.18;
            cur.y += (cur.ty - cur.y) * 0.18;
            cur.s += ((cur.on ? 1 : 0) - cur.s) * 0.1;
            paint(now);
            const moving = Math.abs(cur.tx - cur.x) + Math.abs(cur.ty - cur.y) > 0.3;
            const fading = Math.abs((cur.on ? 1 : 0) - cur.s) > 0.002;
            // keeps breathing while the cursor is over the hero
            if (cur.on || moving || fading) raf = requestAnimationFrame(tick);
            else if (!cur.on) { cur.s = 0; paint(); }
        };
        const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

        const build = async () => {
            W = box.clientWidth; H = box.clientHeight;
            if (!W || !H) return;
            const kind = W >= 1024 ? "web" : "phone";
            const map = await (cache[kind] ??= loadMap(MAPS[kind].src));
            if (!alive) return;
            // Where the text, tags and head are, relative to the hero box.
            const bx = box.getBoundingClientRect();
            const clears: Clear[] = [];
            box.querySelectorAll<HTMLElement>("[data-dots-clear]").forEach((el) => {
                if (!el.getClientRects().length) return; // hidden at this size
                const r = el.getBoundingClientRect();
                if (el.dataset.dotsClear === "head") {
                    // head sits in the top part of the portrait
                    clears.push({ kind: "circle", x: r.left - bx.left + r.width / 2, y: r.top - bx.top + r.height * 0.4, r0: r.width * 0.22, r1: r.width * 0.42 });
                } else {
                    clears.push({ kind: "rect", l: r.left - bx.left, t: r.top - bx.top, r: r.right - bx.left, b: r.bottom - bx.top });
                }
            });
            maxR = MAPS[kind].maxR;
            const cols = Math.ceil((W - GRID / 2) / GRID), rows = Math.ceil((H - GRID / 2) / GRID);
            const n = cols * rows;
            xs = new Float32Array(n); ys = new Float32Array(n); base = new Float32Array(n); kp = new Float32Array(n);
            let i = 0;
            for (let y = GRID / 2; y < H; y += GRID) {
                for (let x = GRID / 2; x < W; x += GRID) {
                    const k = keep(clears, x, y);
                    xs[i] = x; ys[i] = y; kp[i] = k;
                    base[i] = sample(map, (x / W) * map.w, (y / H) * map.h) * k * maxR;
                    i++;
                }
            }
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            cv.width = Math.round(W * dpr);
            cv.height = Math.round(H * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            // the cursor effect is for desktop: wide screens with a mouse
            tracking = kind === "web" && matchMedia("(hover: hover) and (pointer: fine)").matches
                && !matchMedia("(prefers-reduced-motion: reduce)").matches;
            paint();
        };

        const onMove = (e: MouseEvent) => {
            if (!tracking) return;
            const b = box.getBoundingClientRect();
            cur.tx = e.clientX - b.left;
            cur.ty = e.clientY - b.top;
            if (!cur.on) { cur.on = true; if (cur.s < 0.01) { cur.x = cur.tx; cur.y = cur.ty; } }
            kick();
        };
        const onLeave = () => { cur.on = false; kick(); };
        // once the page scrolls, the next section covers the hero: stop the effect
        const onScroll = () => { if (cur.on && window.scrollY > 40) onLeave(); };

        build();
        // rebuild when the hero or any cleared element changes size (e.g. once the fonts load)
        const ro = new ResizeObserver(() => build());
        ro.observe(box);
        box.querySelectorAll("[data-dots-clear]").forEach((el) => ro.observe(el));
        hero.addEventListener("mousemove", onMove);
        hero.addEventListener("mouseleave", onLeave);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", onScroll);
            alive = false;
            cancelAnimationFrame(raf);
            ro.disconnect();
            hero.removeEventListener("mousemove", onMove);
            hero.removeEventListener("mouseleave", onLeave);
        };
    }, []);

    return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
