"use client";

import { useEffect, useMemo, useRef } from "react";

/*
 * The hero name, with a live burst every so often: letter by letter (M, u, h…), each letter
 * shakes for half a second, holds still for WAIT ms, then explodes (every other run it only shakes) into fine particles that spread a short way out, hang for a moment, and then settle back
 * into place, the letter fading back in as they land. Then it rests for GAP ms and plays again.
 * Dark particles with a few green glints; it stays close to the name.
 * Lighter on phones; off for reduced motion; paused while the hero is off screen.
 */

const GAP = 7000; // rest between runs
const FIRST_DELAY = 5000; // after the intro hands over
const STAGGER = 120; // ms between letters
const SHAKE = 500; // ms a letter trembles
const WAIT = 250; // ms it holds still after shaking, before it bursts
const OUT = 420; // ms to burst out
const HOLD = 110; // ms drifting at the widest point
const BACK = 620; // ms to settle back
const INK = "16,16,16";
const GREEN = "22,199,92";

type Pt = {
    ox: number; oy: number; // home position (in the name)
    g: number; // letter index
    dx: number; dy: number; // how far it bursts out
    wx: number; wy: number; // a little drift while hanging
    green: boolean;
};

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export default function OrbitName({
    lines,
    h1ClassName,
    color = "#101010",
}: {
    lines: string[];
    h1ClassName: string;
    color?: string;
}) {
    const h1Ref = useRef<HTMLHeadingElement>(null);
    const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);

    // stable letter index for every non-space character
    const groups = useMemo(() => {
        const map = new Map<string, number>();
        let g = 0;
        lines.forEach((ln, li) => ln.split("").forEach((ch, ci) => { if (ch !== " ") map.set(`${li}_${ci}`, g++); }));
        return map;
    }, [lines]);

    useEffect(() => {
        const h1 = h1Ref.current;
        const section = h1?.closest("section");
        const stage = section?.querySelector<HTMLElement>('[data-dots-clear="head"]')?.parentElement;
        if (!h1 || !section || !stage) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const phone = window.matchMedia("(max-width: 1023px)").matches;
        const STEP = phone ? 2.5 : 2; // finer sampling = more particles
        const SPREAD = phone ? 34 : 48; // how far particles fly, at most

        const canvas = document.createElement("canvas");
        canvas.setAttribute("aria-hidden", "true");
        canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0";
        stage.appendChild(canvas);
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let pts: Pt[] = [];
        let n = 0;
        let dpr = 1, W = 0, H = 0;
        let runStart = -1, raf = 0, timer = 0, burst = true, visible = true, destroyed = false;

        const setLetters = (o: string) => letterRefs.current.forEach((sp) => { if (sp) { sp.style.opacity = o; sp.style.transform = ""; } });

        const sample = async () => {
            await document.fonts.ready;
            if (destroyed) return;
            const sr = stage.getBoundingClientRect();
            W = sr.width; H = sr.height;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);

            const hr = h1.getBoundingClientRect();
            const cs = getComputedStyle(h1);
            const fs = parseFloat(cs.fontSize);
            const lh = parseFloat(cs.lineHeight) || fs * 0.9;
            const font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
            const m = document.createElement("canvas").getContext("2d");
            if (!m) return;
            m.font = font;
            const ls = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
            if ("letterSpacing" in m) (m as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = ls;

            const out: Pt[] = [];
            let g = 0;
            lines.forEach((line, li) => {
                for (let ci = 0; ci < line.length; ci++) {
                    const ch = line[ci];
                    if (ch === " ") continue;
                    const x0 = m.measureText(line.slice(0, ci)).width;
                    const cw = Math.ceil(m.measureText(ch).width) + 6, chh = Math.ceil(fs * 1.4);
                    const c = document.createElement("canvas");
                    c.width = cw; c.height = chh;
                    const cx = c.getContext("2d");
                    if (!cx) continue;
                    cx.font = font;
                    cx.textBaseline = "top";
                    cx.fillText(ch, 0, 0);
                    const img = cx.getImageData(0, 0, cw, chh).data;
                    // the letter's centre, so particles burst outward from it
                    const lx = cw / 2, ly = fs * 0.55;
                    for (let y = 0; y < chh; y += STEP) for (let x = 0; x < cw; x += STEP) {
                        if (img[(Math.floor(y) * cw + Math.floor(x)) * 4 + 3] < 110) continue;
                        const ox = hr.left - sr.left + x0 + x, oy = hr.top - sr.top + li * lh + y;
                        const a = Math.atan2(y - ly, x - lx) + (Math.random() - 0.5) * 0.9;
                        const d = SPREAD * (0.25 + Math.random() * 0.75);
                        out.push({
                            ox, oy, g,
                            dx: Math.cos(a) * d, dy: Math.sin(a) * d,
                            wx: (Math.random() - 0.5) * 6, wy: (Math.random() - 0.5) * 6 - 2,
                            green: Math.random() < 0.07,
                        });
                    }
                    g++;
                }
            });
            pts = out;
            n = g;
        };

        const LIFE = OUT + HOLD + BACK;
        const LEAD = SHAKE + WAIT;
        const END = () => LEAD + (n - 1) * STAGGER + (burst ? LIFE : 0); // shake-only runs end after the last shake

        const frame = (now: number) => {
            raf = 0;
            const t = now - runStart;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, W, H);
            const ink = new Path2D(), green = new Path2D();
            const landed = new Array(n).fill(0); // 0..1, how settled each letter is at the end
            const size = phone ? 0.65 : 0.7;
            if (burst) for (const p of pts) {
                const lt = t - LEAD - p.g * STAGGER;
                if (lt <= 0 || lt >= LIFE) continue;
                let k: number; // 0 = home, 1 = fully burst
                if (lt < OUT) k = easeOut(lt / OUT);
                else if (lt < OUT + HOLD) k = 1;
                else k = 1 - easeInOut((lt - OUT - HOLD) / BACK);
                const drift = clamp01((lt - OUT * 0.5) / (OUT + HOLD)) * k; // small float while out
                const x = p.ox + p.dx * k + p.wx * drift;
                const y = p.oy + p.dy * k + p.wy * drift;
                if (lt > OUT + HOLD + BACK * 0.8) landed[p.g] = Math.max(landed[p.g], (lt - OUT - HOLD - BACK * 0.8) / (BACK * 0.2));
                const path = p.green ? green : ink;
                const r = p.green ? size * 1.3 : size;
                path.moveTo(x + r, y);
                path.arc(x, y, r, 0, Math.PI * 2);
            }
            ctx.fillStyle = `rgba(${INK},0.92)`; ctx.fill(ink);
            ctx.fillStyle = `rgba(${GREEN},1)`; ctx.fill(green);

            // each letter shakes, hides as it bursts, and fades back in as its particles land
            for (let g = 0; g < n; g++) {
                const sp = letterRefs.current[g];
                if (!sp) continue;
                const lt = t - LEAD - g * STAGGER;
                if (lt > -LEAD && lt <= -WAIT) {
                    const k = 1 + (lt + WAIT) / SHAKE; // builds up toward the burst
                    const amp = (phone ? 1.2 : 1.6) * k;
                    sp.style.transform = `translate(${((Math.random() - 0.5) * 2 * amp).toFixed(2)}px, ${((Math.random() - 0.5) * 2 * amp * 0.7).toFixed(2)}px) rotate(${((Math.random() - 0.5) * 3 * k).toFixed(2)}deg)`;
                } else if (sp.style.transform) sp.style.transform = "";
                sp.style.opacity = !burst || lt <= 0 || lt >= LIFE ? "1" : landed[g] > 0 ? landed[g].toFixed(2) : "0";
            }

            if (t < END()) raf = requestAnimationFrame(frame);
            else finish();
        };

        const finish = () => {
            runStart = -1;
            setLetters("1");
            canvas.style.opacity = "0";
            burst = !burst; // alternate: shake + burst, then shake only
            schedule(GAP);
        };

        const run = () => {
            timer = 0;
            if (destroyed) return;
            if (!visible || document.hidden || window.scrollY > window.innerHeight * 0.5 || !pts.length) return schedule(2000);
            canvas.style.opacity = "1";
            runStart = performance.now();
            raf = requestAnimationFrame(frame);
        };

        const schedule = (ms: number) => { clearTimeout(timer); timer = window.setTimeout(run, ms); };

        const reset = () => {
            cancelAnimationFrame(raf); raf = 0;
            if (runStart >= 0) { runStart = -1; setLetters("1"); canvas.style.opacity = "0"; }
            sample().then(() => schedule(GAP / 2));
        };

        const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
        io.observe(section);
        let rt = 0;
        const onResize = () => { clearTimeout(rt); rt = window.setTimeout(reset, 250); };
        window.addEventListener("resize", onResize);

        const begin = () => { sample().then(() => schedule(FIRST_DELAY)); };
        let fallback = 0;
        const onIntro = () => { window.removeEventListener("intro:done", onIntro); clearTimeout(fallback); begin(); };
        if (document.documentElement.dataset.introDone === "1") begin();
        else {
            window.addEventListener("intro:done", onIntro);
            fallback = window.setTimeout(onIntro, 12000); // in case there is no intro
        }

        return () => {
            destroyed = true;
            cancelAnimationFrame(raf);
            clearTimeout(timer); clearTimeout(rt); clearTimeout(fallback);
            window.removeEventListener("intro:done", onIntro);
            window.removeEventListener("resize", onResize);
            io.disconnect();
            canvas.remove();
            setLetters("1");
        };
    }, [lines]);

    return (
        <h1 ref={h1Ref} className={`${h1ClassName} m-0 cursor-default select-none`} aria-label={lines.join(" ")} style={{ color }}>
            {lines.map((ln, li) => (
                <span key={li} className="block">
                    {ln.split("").map((ch, ci) => {
                        if (ch === " ") return <span key={ci}>&nbsp;</span>;
                        const g = groups.get(`${li}_${ci}`) ?? 0;
                        return (
                            <span key={ci} ref={(el) => { letterRefs.current[g] = el; }} className="inline-block">
                                {ch}
                            </span>
                        );
                    })}
                </span>
            ))}
        </h1>
    );
}
