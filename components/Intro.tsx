"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Intro: particles assemble the name in the centre of a dark screen, then the name flies into
 * its exact place in the hero while the dark screen opens as a growing circle from the photo.
 * Plays on every load. Click/tap skips it. Off for prefers-reduced-motion.
 *
 * The hero's real <h1> is hidden while the intro runs; the intro's copy lands on exactly the
 * same box, font and colour, so removing the overlay at the end is seamless.
 */

const LINES = ["MUHAMMED", "RINSHAD"];
const IVORY = [245, 245, 240];
const CHARCOAL = [26, 26, 29];

// Timeline (ms)
const T_PARTS = 150;      // particles start
const P_DUR = 950;        // each particle's flight
const T_SOLID = 1350;     // particles → crisp text
const T_FLY = 1750;       // name starts flying to the hero
const FLY_DUR = 850;
const T_OPEN = 1700;      // circle starts opening
const OPEN_DUR = 900;
const T_END = 2650;

// Runs before paint (server HTML): reduced-motion users never see the overlay.
const SKIP_SCRIPT = `try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("intro-skip")}catch(e){}`;
const CSS = `html.intro-skip .intro-overlay{display:none!important}`;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const easeOutQuart = (k: number) => 1 - Math.pow(1 - k, 4);
const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",")})`;

export default function Intro() {
    const [done, setDone] = useState(false);
    const overlayRef = useRef<HTMLDivElement>(null);
    const bgRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const nameRef = useRef<HTMLHeadingElement>(null);
    const labelRef = useRef<HTMLSpanElement>(null);
    const skipRef = useRef<() => void>(() => {});

    useEffect(() => {
        const html = document.documentElement;
        if (html.classList.contains("intro-skip")) {
            requestAnimationFrame(() => setDone(true));
            return;
        }

        let raf = 0;
        let cancelled = false;
        let finished = false;
        const heroH1 = document.querySelector<HTMLElement>("#home h1");
        const prevOverflow = html.style.overflow;
        html.style.overflow = "hidden";
        if ("scrollRestoration" in history) history.scrollRestoration = "manual";
        window.scrollTo(0, 0);

        const finish = () => {
            if (finished) return;
            finished = true;
            cancelAnimationFrame(raf);
            html.style.overflow = prevOverflow;
            if (heroH1) heroH1.style.visibility = "";
            setDone(true);
        };

        // Skip: fade the overlay out quickly and hand over.
        skipRef.current = () => {
            if (finished || !overlayRef.current) return;
            cancelAnimationFrame(raf);
            if (heroH1) heroH1.style.visibility = "";
            const a = overlayRef.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, easing: "ease-out", fill: "forwards" });
            a.onfinish = finish;
        };

        const start = async () => {
            // Wait for the display font so the particles and the text match the hero exactly.
            await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
            const name = nameRef.current, cv = canvasRef.current, bg = bgRef.current, label = labelRef.current;
            if (cancelled || !heroH1 || !name || !cv || !bg || !label) return finish();

            heroH1.style.visibility = "hidden";
            const vw = window.innerWidth, vh = window.innerHeight;
            const r = heroH1.getBoundingClientRect();
            const cs = getComputedStyle(heroH1);
            const fontPx = parseFloat(cs.fontSize);

            // Copy the hero h1's box and type, then scale it up into the centre.
            Object.assign(name.style, {
                left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`,
                fontSize: cs.fontSize, lineHeight: cs.lineHeight, letterSpacing: cs.letterSpacing,
            });
            // The h1 box is wider than its text; centre and size by the letters themselves.
            let textW = 0;
            heroH1.querySelectorAll("span span").forEach((sp) => {
                textW = Math.max(textW, sp.getBoundingClientRect().right - r.left);
            });
            textW = textW || r.width;
            const S = Math.max(1, Math.min((vw * 0.86) / textW, (vh * 0.42) / r.height, 2.4));
            const tx0 = (vw - textW * S) / 2 - r.left;
            const ty0 = (vh - r.height * S) / 2 - r.top;
            const setName = (e: number) => {
                const s = S + (1 - S) * e;
                name.style.transform = `translate(${tx0 * (1 - e)}px, ${ty0 * (1 - e)}px) scale(${s})`;
            };
            setName(0);
            label.style.top = `${(vh - r.height * S) / 2 - 34}px`;

            // Sample particle targets: draw each letter where the scaled copy shows it.
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            cv.width = vw * dpr; cv.height = vh * dpr;
            const ctx = cv.getContext("2d")!;
            const off = document.createElement("canvas");
            off.width = vw; off.height = vh;
            const octx = off.getContext("2d", { willReadFrequently: true })!;
            octx.font = `${cs.fontWeight} ${fontPx * S}px ${cs.fontFamily}`;
            octx.fillStyle = "#fff";
            const ascent = octx.measureText("M").fontBoundingBoxAscent || fontPx * S * 0.9;
            name.querySelectorAll<HTMLSpanElement>("[data-ch]").forEach((sp) => {
                const b = sp.getBoundingClientRect();
                octx.fillText(sp.textContent ?? "", b.left, b.top + ascent);
            });
            const data = octx.getImageData(0, 0, vw, vh).data;
            const step = vw < 640 ? 2 : 3;
            const parts: { x: number; y: number; sx: number; sy: number; d: number }[] = [];
            for (let y = 0; y < vh; y += step) {
                for (let x = 0; x < vw; x += step) {
                    if (data[(y * vw + x) * 4 + 3] > 128) {
                        const a = Math.random() * Math.PI * 2;
                        const dist = (0.35 + Math.random() * 0.75) * Math.max(vw, vh);
                        parts.push({
                            x, y,
                            sx: x + Math.cos(a) * dist,
                            sy: y + Math.sin(a) * dist,
                            d: (x / vw) * 380 + Math.random() * 160,
                        });
                    }
                }
            }
            const size = vw < 640 ? 0.9 : 1.1; // tiny dots, densely packed

            // Circle opens from the photo (right half on desktop, lower middle on phones).
            const cx = vw >= 1024 ? vw * 0.75 : vw * 0.5;
            const cy = vw >= 1024 ? vh * 0.58 : vh * 0.72;
            const maxR = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy)) + 2;

            const t0 = performance.now();
            const frame = (now: number) => {
                const t = now - t0;

                // 1. particles fly in
                if (t < T_SOLID + 400) {
                    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                    ctx.clearRect(0, 0, vw, vh);
                    ctx.fillStyle = "#F5F5F0";
                    for (const p of parts) {
                        const k = clamp((t - T_PARTS - p.d) / P_DUR);
                        if (k <= 0) continue;
                        const e = easeOutQuart(k);
                        ctx.globalAlpha = Math.min(1, k * 2.5);
                        ctx.fillRect(p.sx + (p.x - p.sx) * e, p.sy + (p.y - p.sy) * e, size, size);
                    }
                    ctx.globalAlpha = 1;
                }

                // 2. particles hand over to crisp text
                const solid = clamp((t - T_SOLID) / 300);
                cv.style.opacity = String(1 - solid);
                name.style.opacity = String(solid);

                // label in, then out as the name leaves
                label.style.opacity = String(Math.min(clamp((t - 450) / 450), 1 - clamp((t - T_FLY + 150) / 300)));

                // 3. name flies into the hero and turns dark
                const f = easeInOut(clamp((t - T_FLY) / FLY_DUR));
                setName(f);
                name.style.color = mix(IVORY, CHARCOAL, clamp((f - 0.2) / 0.5));

                // 4. dark screen opens as a circle from the photo
                const o = easeInOut(clamp((t - T_OPEN) / OPEN_DUR));
                const R = o * maxR;
                const mask = `radial-gradient(circle at ${cx}px ${cy}px, transparent ${R}px, #000 ${R + 1}px)`;
                bg.style.maskImage = mask;
                bg.style.setProperty("-webkit-mask-image", mask);

                if (t >= T_END) return finish();
                raf = requestAnimationFrame(frame);
            };
            raf = requestAnimationFrame(frame);
        };
        start();

        return () => {
            cancelled = true;
            cancelAnimationFrame(raf);
            html.style.overflow = prevOverflow;
            if (heroH1) heroH1.style.visibility = "";
        };
    }, []);

    return (
        <>
            <script dangerouslySetInnerHTML={{ __html: SKIP_SCRIPT }} />
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            {!done && (
                <div
                    ref={overlayRef}
                    className="intro-overlay fixed inset-0 select-none"
                    style={{ zIndex: 10000, cursor: "pointer" }}
                    onClick={() => skipRef.current()}
                    aria-hidden="true"
                >
                    <div ref={bgRef} className="absolute inset-0" style={{ background: "#1A1A1D" }} />
                    <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
                    <span
                        ref={labelRef}
                        className="absolute left-0 right-0 text-center font-mono text-[10px] sm:text-xs tracking-[0.35em] uppercase text-gray-cool"
                        style={{ opacity: 0, top: "40%" }}
                    >
                        MERN Stack Developer
                    </span>
                    <h1
                        ref={nameRef}
                        className="absolute font-display font-black leading-[0.88] tracking-tighter m-0"
                        style={{ opacity: 0, color: "#F5F5F0", transformOrigin: "0 0", willChange: "transform", fontSize: "clamp(2.8rem, 8vw, 7rem)" }}
                    >
                        {LINES.map((ln) => (
                            <span key={ln} className="block whitespace-nowrap">
                                {ln.split("").map((ch, i) => (
                                    <span key={i} data-ch="">{ch}</span>
                                ))}
                            </span>
                        ))}
                    </h1>
                    <span className="absolute bottom-6 right-6 font-mono text-[10px] tracking-widest uppercase text-ivory/30">
                        Tap to skip
                    </span>
                </div>
            )}
        </>
    );
}
