"use client";

import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import { Chip } from "./site/ui";
import CountUp from "./site/CountUp";

/** How long the paragraph holds on screen while it reveals, in screen heights of scrolling. */
const HOLD_VH = 120;

const STRONG = "I build websites, applications, and the systems behind them.";
const REST = "I'm a BCA graduate and MERN Stack Developer with hands-on experience in full-stack development, working with React, Next.js, Node.js, and MongoDB. From social platforms to complex academy systems, I enjoy turning ideas into functional, user-focused products.";

const STATS = [
    { n: "73", label: "Public pages", labelClass: "text-brand" },
    { n: "31", label: "SEO pages", labelClass: "text-brand-dim" },
    { n: "35", label: "Pages with JSON-LD", labelClass: "text-brand-dim" },
];

/** Small white cross where the grid lines meet (web only). */
function Cross({ className }: { className: string }) {
    return (
        <span aria-hidden="true" className={`pointer-events-none absolute hidden size-4 lg:block ${className}`}>
            <span className="absolute left-0 top-1/2 h-px w-4 -translate-y-1/2 bg-white/70" />
            <span className="absolute left-1/2 top-0 h-4 w-px -translate-x-1/2 bg-white/70" />
        </span>
    );
}

/*
 * The paragraph lights up letter by letter as you scroll. One CSS variable (--p, 0 to 1) on the
 * paragraph drives every letter through a CSS calc, so scrolling updates a single style.
 * Every letter goes from dim to full white.
 */
function RevealText({ pRef }: { pRef: React.RefObject<HTMLParagraphElement | null> }) {
    const text = `${STRONG} ${REST}`;
    const words = text.split(" ");
    // the last letter is fully white by p = 0.96, a little before the hold ends
    const span = 6;
    const gap = 0.96 / (text.length + span);
    let idx = 0;

    return (
        <p
            ref={pRef}
            aria-label={text}
            style={{ "--p": 0 } as CSSProperties}
            className="my-auto px-5 py-8 text-center text-[clamp(20px,3.6svh,28px)] font-medium leading-[1.3] tracking-[-0.01em] text-white lg:my-0 lg:flex-1 lg:border-r lg:border-white/14 lg:text-left lg:px-10 lg:pb-10 lg:pt-[62px] lg:text-[clamp(26px,5.2svh,40px)]"
        >
            {words.map((word, wi) => {
                const letters = word.split("").map((ch) => {
                    const start = idx++ * gap;
                    return (
                        <span key={idx} style={{ opacity: `clamp(0.14, calc(0.14 + 0.86 * (var(--p) - ${start.toFixed(5)}) / ${(gap * span).toFixed(5)}), 1)` }}>
                            {ch}
                        </span>
                    );
                });
                idx++; // the space
                return (
                    <Fragment key={wi}>
                        <span aria-hidden="true" className="inline-block whitespace-nowrap">{letters}</span>
                        {wi < words.length - 1 && " "}
                    </Fragment>
                );
            })}
        </p>
    );
}

/*
 * Scroll stop: the panel and paragraph fill one screen and hold in place while the paragraph
 * reveals (a spacer of HOLD_VH supplies the scrolling). Only once the text is fully white do
 * the page scroll on normally, with the numbers directly below (no stacking).
 */
export default function About() {
    const topRef = useRef<HTMLDivElement>(null);
    const spacerRef = useRef<HTMLDivElement>(null);
    const statsRef = useRef<HTMLDivElement>(null);
    const pRef = useRef<HTMLParagraphElement>(null);

    useEffect(() => {
        const held = topRef.current;
        const spacer = spacerRef.current;
        const stats = statsRef.current;
        if (!held || !spacer || !stats) return;
        let raf = 0;
        const update = () => {
            raf = 0;
            const vh = window.innerHeight;
            const h = held.offsetHeight;
            const base = Math.min(0, vh - h); // taller than the screen: hold with its bottom in view
            // no stacking: as soon as the reveal ends, the text scrolls on with the numbers
            // right below it (they never slide over it)
            const release = stats.getBoundingClientRect().top - h;
            held.style.top = `${Math.min(base, release)}px`;
            const hold = spacer.offsetHeight || 1;
            const p = (base + h - spacer.getBoundingClientRect().top) / hold;
            pRef.current?.style.setProperty("--p", Math.min(1, Math.max(0, p)).toFixed(4));
        };
        const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
            held.style.top = "";
        };
    }, []);

    return (
        <section id="about" className="relative bg-ink text-white">
            {/* One full screen: lined panel + paragraph */}
            <div ref={topRef} className="sticky flex h-[max(100svh,560px)] flex-col bg-ink pt-[30px] lg:pt-20">
                <div className="flex flex-1 flex-col border-t border-white/14">
                    <div className="relative mx-auto flex w-full max-w-[1440px] flex-1 flex-col lg:grid lg:grid-cols-[440px_1fr] lg:px-[60px]">
                        <Cross className="lg:left-[52px] lg:top-[-8px]" />
                        <Cross className="lg:right-[52px] lg:top-[-8px]" />

                        <div className="hatch flex h-[120px] shrink-0 items-center justify-center border-b border-white/14 px-5 [--hatch-gap:16px] lg:block lg:h-auto lg:border-x lg:border-b-0 lg:p-10">
                            <Chip>A little about me</Chip>
                        </div>

                        <RevealText pRef={pRef} />
                    </div>
                </div>
            </div>

            <div ref={spacerRef} aria-hidden="true" style={{ height: `${HOLD_VH}vh` }} />

            {/* Numbers: slide up over the paragraph once it has fully revealed */}
            <div ref={statsRef} className="relative z-[1] bg-ink pb-[30px] lg:pb-[61px]">
                <div className="border-y border-white/14">
                    <ul className="relative mx-auto max-w-[1440px] lg:grid lg:grid-cols-3 lg:px-[60px]">
                        <Cross className="lg:top-[-8px] lg:left-[52px]" />
                        <Cross className="lg:top-[-8px] lg:right-[52px]" />
                        <Cross className="lg:bottom-[-8px] lg:left-[52px]" />
                        <Cross className="lg:bottom-[-8px] lg:right-[52px]" />
                        {STATS.map((s, i) => (
                            <li
                                data-reveal=""
                                key={s.label}
                                className={`flex items-end justify-between whitespace-nowrap px-5 py-6 lg:h-[200px] lg:px-10 lg:py-9 ${i > 0 ? "border-t border-white/14 lg:border-t-0" : ""} lg:border-r lg:border-white/14 ${i === 0 ? "lg:border-l" : ""}`}
                            >
                                <span className="text-[64px] font-medium leading-[64px] tracking-[-0.04em] lg:text-[88px] lg:leading-[88px]">
                                    <CountUp to={Number(s.n)} />
                                    <span className="text-brand">+</span>
                                </span>
                                <span className={`text-[16px] leading-6 ${s.labelClass}`}>{s.label}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}
