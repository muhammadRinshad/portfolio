"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Intro, on a dark screen:
 *   1. "Hi, I'm" rises in, letter by letter.
 *   2. Particles gather into the name, which turns into solid text.
 *   3. Both move to the hero together: the label glides, the name breaks
 *      back into particles that stream to the hero and become solid text there, while the
 *      dark screen opens as a growing circle from the photo.
 *   4. The hero's "MERN Stack Developer" line fades up in place once the name has landed.
 * Plays on every load. Click/tap skips it. Off for prefers-reduced-motion.
 *
 * The hero's own label, h1 and role are hidden while the intro runs; the intro's copies land
 * on exactly the same spots, then cross-fade to them.
 */

const LINES = ["Muhammed", "Rinshad"];
const LABEL = "Hi, I'm";
const IVORY = [245, 245, 240];
const CHARCOAL = [16, 16, 16]; // hero name colour (ink)

// Timeline (ms)
const T_LABEL = 250;      // "Hi, I'm" starts typing
const TYPE_GAP = 110;     // time between typed characters
const CHAR_IN = 260;      // one character fading in
const BLINK = 530;        // cursor blink half-period
const TYPE_PAUSE = 380;   // little pause between "Hi," and "I'm"
const T_TYPED = T_LABEL + LABEL.length * TYPE_GAP + TYPE_PAUSE + CHAR_IN; // "Hi, I'm" fully typed
const T_PARTS = T_TYPED + 120; // particles start gathering only after that
const P_DUR = 850;        // each particle's flight in
const G_STAGGER = 55;     // gather: gap between letters
const G_JITTER = 140;     // gather: random spread inside a letter
const LETTER_FADE = 260;  // one letter: particles ↔ solid
const N_LETTERS = LINES.join("").length;
const T_FLY = T_PARTS + 2000; // label and name move to the hero
const GLIDE = 900;        // label glide
const BREAK = 160;        // one solid letter → particles
const S_STAGGER = 45;     // stream: gap between letters
const S_JITTER = 60;      // stream: random spread inside a letter
const STREAM = 800;       // each particle's trip to the hero
const T_OPEN = T_FLY - 50;  // circle starts opening
const OPEN_DUR = 950;
const FADE = 220;         // label copy → hero label
const T_NAME_LAND = T_FLY + (N_LETTERS - 1) * S_STAGGER + S_JITTER + STREAM;
const T_ROLE_IN = T_NAME_LAND - 150; // hero role line fades up
const T_END = T_NAME_LAND + LETTER_FADE + 40;
// When letter i turns solid in the centre, and when it lands in the hero.
const solidAt = (i: number) => T_PARTS + i * G_STAGGER + G_JITTER + P_DUR * 0.8;
const landAt = (i: number) => T_FLY + i * S_STAGGER + S_JITTER + STREAM;

// Runs before paint (server HTML): reduced-motion users never see the overlay.
const SKIP_SCRIPT = `try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("intro-skip")}catch(e){}`;
const CSS = `html.intro-skip .intro-overlay{display:none!important}`;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const easeOutQuart = (k: number) => 1 - Math.pow(1 - k, 4);
const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",")})`;

/** Text that types itself out, with a cursor after the last typed character. */
function Typed({ text }: { text: string }) {
    return (
        <>
            {text.split("").map((ch, i) => (
                <span key={i} data-type="" className="inline-block whitespace-pre" style={{ opacity: 0 }}>
                    {ch}
                </span>
            ))}
            <span
                data-caret=""
                className="absolute left-0"
                style={{ top: "50%", width: "0.09em", height: "1.15em", marginTop: "-0.6em", background: "currentColor", opacity: 0 }}
            />
        </>
    );
}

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
        const heroLabel = document.querySelector<HTMLElement>("#home [data-hero-label]");
        // The role tag exists twice (phone and web layouts); use the one on screen.
        const heroRole = Array.from(document.querySelectorAll<HTMLElement>("#home [data-hero-role]"))
            .find((el) => el.getClientRects().length > 0) ?? null;
        const heroEls = [heroH1, heroLabel, heroRole];
        const heroLetters = heroH1 ? Array.from(heroH1.querySelectorAll<HTMLElement>("span span")) : [];
        const showHero = (el: HTMLElement | null) => {
            if (!el) return;
            el.style.visibility = "";
            if (el === heroH1) heroLetters.forEach((sp) => { sp.style.opacity = "1"; });
        };
        const prevOverflow = html.style.overflow;
        html.style.overflow = "hidden";
        if ("scrollRestoration" in history) history.scrollRestoration = "manual";
        window.scrollTo(0, 0);

        const finish = () => {
            if (finished) return;
            finished = true;
            cancelAnimationFrame(raf);
            html.style.overflow = prevOverflow;
            heroEls.forEach(showHero);
            setDone(true);
            // lets the hero's name animation know the intro has handed over
            document.documentElement.dataset.introDone = "1";
            window.dispatchEvent(new Event("intro:done"));
        };

        // Skip: fade the overlay out quickly and hand over.
        skipRef.current = () => {
            if (finished || !overlayRef.current) return;
            cancelAnimationFrame(raf);
            heroEls.forEach(showHero);
            const a = overlayRef.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, easing: "ease-out", fill: "forwards" });
            a.onfinish = finish;
        };

        const start = async () => {
            // Wait for the fonts so the particles and the text match the hero exactly.
            await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
            const name = nameRef.current, cv = canvasRef.current, bg = bgRef.current;
            const label = labelRef.current;
            if (cancelled || !heroH1 || !heroLabel || !heroRole || !name || !cv || !bg || !label) return finish();

            heroEls.forEach((el) => { if (el) el.style.visibility = "hidden"; });
            const vw = window.innerWidth, vh = window.innerHeight;
            const r = heroH1.getBoundingClientRect();
            const cs = getComputedStyle(heroH1);
            const fontPx = parseFloat(cs.fontSize);

            // Copy the hero's type onto the intro's copies.
            Object.assign(name.style, {
                left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`,
                fontSize: cs.fontSize, lineHeight: cs.lineHeight, letterSpacing: cs.letterSpacing,
                fontFamily: cs.fontFamily, fontWeight: cs.fontWeight,
            });
            const ls = getComputedStyle(heroLabel);
            Object.assign(label.style, {
                fontSize: ls.fontSize, lineHeight: ls.lineHeight, letterSpacing: ls.letterSpacing,
                fontFamily: ls.fontFamily, fontWeight: ls.fontWeight,
            });

            // Centre layout: label and name stacked as one group.
            // The h1 box is wider than its text; size by the letters, and measure each line.
            const lineW = LINES.map(() => 0);
            heroLetters.forEach((sp, i) => {
                const line = i < LINES[0].length ? 0 : 1;
                lineW[line] = Math.max(lineW[line], sp.getBoundingClientRect().right - r.left);
            });
            const textW = Math.max(...lineW) || r.width;
            // In the centre every line is centred; in the hero they are left-aligned.
            const lineOff = lineW.map((w) => (w ? (textW - w) / 2 : 0));
            Array.from(name.children).forEach((ln, l) => {
                (ln as HTMLElement).style.transform = `translateX(${lineOff[l] ?? 0}px)`;
            });
            const S = Math.max(1, Math.min((vw * 0.86) / textW, (vh * 0.4) / r.height, 2.4));
            const LS = vw < 640 ? 1.25 : 1.35;  // label scale in the centre
            const GAP = vw < 640 ? 18 : 26;
            const lW = label.offsetWidth, lH = label.offsetHeight;
            const groupH = lH * LS + GAP + r.height * S;
            const groupTop = (vh - groupH) / 2;
            const nameTop = groupTop + lH * LS + GAP;
            const tx0 = (vw - textW * S) / 2 - r.left;
            const ty0 = nameTop - r.top;
            name.style.transform = `translate(${tx0}px, ${ty0}px) scale(${S})`;

            // The label sits at its centre spot; its glide target is read at take-off.
            const lStart = { x: (vw - lW * LS) / 2, y: groupTop };
            Object.assign(label.style, { left: `${lStart.x}px`, top: `${lStart.y}px`, transform: `scale(${LS})` });
            label.style.opacity = "1";
            // Typing: each character fades up softly and the cursor glides along behind them.
            const labelChars = Array.from(label.querySelectorAll<HTMLSpanElement>("[data-type]"));
            const caret = label.querySelector<HTMLSpanElement>("[data-caret]");
            // When each character appears; the pause lands after the space following "Hi,".
            const pauseAfter = LABEL.indexOf(" ");
            const typeAt = labelChars.map((_, i) => T_LABEL + (i + 1) * TYPE_GAP + (i > pauseAfter ? TYPE_PAUSE : 0));
            const typedEnd = typeAt[typeAt.length - 1] ?? T_LABEL;
            const charRight = labelChars.map((c) => c.offsetLeft + c.offsetWidth);
            const caretGap = parseFloat(ls.fontSize) * 0.15;
            let caretX = 0, lastT = 0;
            const type = (t: number) => {
                let target = 0;
                labelChars.forEach((c, i) => {
                    const k = easeOutQuart(clamp((t - typeAt[i]) / CHAR_IN));
                    c.style.opacity = String(k);
                    c.style.transform = `translateY(${(1 - k) * 0.35}em)`;
                    c.style.filter = k < 1 ? `blur(${(1 - k) * 3}px)` : "";
                    if (t >= typeAt[i]) target = charRight[i] + caretGap;
                });
                if (!caret) return;
                // the cursor eases toward the end of the typed text
                const dt = Math.min(64, t - lastT);
                lastT = t;
                caretX += (target - caretX) * (1 - Math.exp(-dt / 45));
                caret.style.transform = `translateX(${caretX}px)`;
                // steady while typing, then a soft breathing blink; fades as the label takes off
                const blink = t < typedEnd ? 1 : 0.5 + 0.5 * Math.cos(((t - typedEnd) / BLINK) * Math.PI);
                const appear = clamp((t - (T_LABEL - 150)) / 150);
                const leave = 1 - clamp((t - T_FLY) / 150);
                caret.style.opacity = String(appear * blink * leave);
            };

            // Colour: a paused animation interpolates to whatever colour the hero label uses.
            const colourAnim = (el: HTMLElement, to: HTMLElement) => {
                const a = el.animate([{ color: getComputedStyle(el).color }, { color: getComputedStyle(to).color }], { duration: 1000, fill: "both" });
                a.pause();
                return a;
            };
            const labelColour = colourAnim(label, heroLabel);

            // Sample particles: draw each letter where the centre copy shows it.
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            cv.width = vw * dpr; cv.height = vh * dpr;
            const ctx = cv.getContext("2d")!;
            const off = document.createElement("canvas");
            off.width = vw; off.height = vh;
            const octx = off.getContext("2d", { willReadFrequently: true })!;
            octx.font = `${cs.fontWeight} ${fontPx * S}px ${cs.fontFamily}`;
            octx.fillStyle = "#fff";
            const ascent = octx.measureText("M").fontBoundingBoxAscent || fontPx * S * 0.9;
            const step = vw < 640 ? 2 : 3;
            const nameLetters = Array.from(name.querySelectorAll<HTMLSpanElement>("[data-ch]"));
            type P = { x: number; y: number; sx: number; sy: number; d: number; hx: number; hy: number; cx: number; cy: number; d2: number };
            const groups: P[][] = nameLetters.map(() => []);
            // Each letter is drawn and sampled on its own, so every dot belongs to exactly one
            // letter (the lines overlap, so boxes alone would mix up neighbouring letters).
            nameLetters.forEach((sp, li) => {
                const b = sp.getBoundingClientRect();
                const padX = b.width * 0.3, padY = b.height * 0.4;
                const x0 = Math.max(0, Math.floor((b.left - padX) / step) * step);
                const y0 = Math.max(0, Math.floor((b.top - padY) / step) * step);
                const x1 = Math.min(vw, Math.ceil(b.right + padX));
                const y1 = Math.min(vh, Math.ceil(b.bottom + padY));
                const w = x1 - x0, h = y1 - y0;
                if (w <= 0 || h <= 0) return;
                octx.clearRect(x0, y0, w, h);
                octx.fillText(sp.textContent ?? "", b.left, b.top + ascent);
                const data = octx.getImageData(x0, y0, w, h).data;
                octx.clearRect(x0, y0, w, h);
                for (let y = y0; y < y1; y += step) {
                    for (let x = x0; x < x1; x += step) {
                        if (data[((y - y0) * w + (x - x0)) * 4 + 3] <= 128) continue;
                        const a = Math.random() * Math.PI * 2;
                        const dist = (0.35 + Math.random() * 0.75) * Math.max(vw, vh);
                        // Same spot in the hero: undo the centre copy's translate + scale
                        // and its line centring.
                        const hx = r.left + (x - r.left - tx0) / S - lineOff[li < LINES[0].length ? 0 : 1];
                        const hy = r.top + (y - r.top - ty0) / S;
                        // Curve control point: halfway, pushed out sideways for a streaming arc.
                        const mx = (x + hx) / 2, my = (y + hy) / 2;
                        const len = Math.hypot(hx - x, hy - y) || 1;
                        const bend = (Math.random() - 0.5) * len * 0.5;
                        groups[li].push({
                            x, y,
                            sx: x + Math.cos(a) * dist,
                            sy: y + Math.sin(a) * dist,
                            d: li * G_STAGGER + Math.random() * G_JITTER,
                            hx, hy,
                            cx: mx + (-(hy - y) / len) * bend,
                            cy: my + ((hx - x) / len) * bend,
                            d2: li * S_STAGGER + Math.random() * S_JITTER,
                        });
                    }
                }
            });
            const size = vw < 640 ? 0.9 : 1.1; // tiny dots, densely packed

            // Circle opens from the portrait (centred, near the bottom).
            const ocx = vw * 0.5;
            const ocy = vw >= 1024 ? vh * 0.62 : vh * 0.72;
            const maxR = Math.hypot(Math.max(ocx, vw - ocx), Math.max(ocy, vh - ocy)) + 2;

            let lEnd: { x: number; y: number } | null = null;
            let labelShown = false, nameShown = false, roleShown = false;
            const bigDot = Math.max(size, (step / S) * 1.05);

            const t0 = performance.now();
            const frame = (now: number) => {
                const t = now - t0;
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

                // 1. label types itself out
                type(t);

                // 2. name: each letter's particles gather, then that letter turns solid
                nameLetters.forEach((sp, i) => {
                    const solidIn = clamp((t - solidAt(i)) / LETTER_FADE);
                    const broken = clamp((t - T_FLY - i * S_STAGGER) / BREAK);
                    sp.style.opacity = String(solidIn * (1 - broken));
                });
                name.style.opacity = "1";

                // 3. label glides to its hero spot
                if (t >= T_FLY && !lEnd) {
                    const lb = heroLabel.getBoundingClientRect();
                    lEnd = { x: lb.left, y: lb.top };
                }
                const g = easeInOut(clamp((t - T_FLY) / GLIDE));
                if (lEnd) {
                    label.style.transform = `translate(${(lEnd.x - lStart.x) * g}px, ${(lEnd.y - lStart.y) * g}px) scale(${LS + (1 - LS) * g})`;
                }
                labelColour.currentTime = g * 1000;
                if (t >= T_FLY + GLIDE) {
                    if (!labelShown) { labelShown = true; showHero(heroLabel); }
                    label.style.opacity = String(1 - clamp((t - T_FLY - GLIDE) / FADE));
                }

                // 4. the hero's role line fades up in place
                if (t >= T_ROLE_IN && !roleShown) {
                    roleShown = true;
                    showHero(heroRole);
                    heroRole.animate(
                        [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "translateY(0)" }],
                        { duration: 700, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
                    );
                }

                // 4b. letter by letter, the name breaks into particles that stream to the hero,
                //     and each letter turns solid there as its particles land
                if (t >= T_FLY && !nameShown) {
                    nameShown = true;
                    heroLetters.forEach((sp) => { sp.style.opacity = "0"; });
                    heroH1.style.visibility = "";
                }
                ctx.clearRect(0, 0, vw, vh);
                groups.forEach((grp, i) => {
                    const solidIn = clamp((t - solidAt(i)) / LETTER_FADE);
                    const broken = clamp((t - T_FLY - i * S_STAGGER) / BREAK);
                    const landed = clamp((t - landAt(i)) / LETTER_FADE);
                    if (heroLetters[i] && t >= T_FLY) heroLetters[i].style.opacity = String(landed);
                    const alpha = Math.max(1 - solidIn, broken) * (1 - landed);
                    if (alpha <= 0) return;
                    const trip = clamp((t - T_FLY - i * S_STAGGER) / (STREAM + S_JITTER));
                    ctx.fillStyle = mix(IVORY, CHARCOAL, clamp((trip - 0.05) / 0.35));
                    const dot = size + (bigDot - size) * clamp((trip - 0.5) / 0.5);
                    for (const p of grp) {
                        let x: number, y: number, pa = alpha;
                        if (t < T_FLY + p.d2) {
                            const k = clamp((t - T_PARTS - p.d) / P_DUR);
                            if (k <= 0) continue;
                            const e = easeOutQuart(k);
                            pa *= Math.min(1, k * 2.5);
                            x = p.sx + (p.x - p.sx) * e;
                            y = p.sy + (p.y - p.sy) * e;
                        } else {
                            const e = easeInOut(clamp((t - T_FLY - p.d2) / STREAM));
                            const u = 1 - e;
                            x = u * u * p.x + 2 * u * e * p.cx + e * e * p.hx;
                            y = u * u * p.y + 2 * u * e * p.cy + e * e * p.hy;
                        }
                        ctx.globalAlpha = pa;
                        ctx.fillRect(x, y, dot, dot);
                    }
                });
                ctx.globalAlpha = 1;

                // 5. dark screen opens as a circle from the photo
                const o = easeInOut(clamp((t - T_OPEN) / OPEN_DUR));
                const R = o * maxR;
                const mask = `radial-gradient(circle at ${ocx}px ${ocy}px, transparent ${R}px, #000 ${R + 1}px)`;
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
            heroEls.forEach(showHero);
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
                    <div ref={bgRef} className="absolute inset-0" style={{ background: "#101010" }} />
                    <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
                    <span
                        ref={labelRef}
                        className="absolute block whitespace-nowrap uppercase text-ivory/75"
                        style={{ opacity: 0, left: 0, top: 0, transformOrigin: "0 0", willChange: "transform" }}
                    >
                        <Typed text={LABEL} />
                    </span>
                    <h1
                        ref={nameRef}
                        className="absolute m-0"
                        style={{ opacity: 0, color: "#F5F5F0", transformOrigin: "0 0", willChange: "transform" }}
                    >
                        {LINES.map((ln) => (
                            <span key={ln} className="block whitespace-nowrap">
                                {ln.split("").map((ch, i) => (
                                    <span key={i} data-ch="">{ch}</span>
                                ))}
                            </span>
                        ))}
                    </h1>
                    <span className="absolute bottom-6 right-6 font-semimono text-[11px] tracking-widest uppercase text-ivory/30">
                        Tap to skip
                    </span>
                </div>
            )}
        </>
    );
}
