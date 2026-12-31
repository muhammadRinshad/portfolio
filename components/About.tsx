"use client";

import Image from "next/image";
import EdgeBlur from "./EdgeBlur";
import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import { motion, useTransform, useMotionValue, MotionValue } from "framer-motion";

const PHOTO = "/me%20cartoon%203.webp";
/** How long About holds in place (in screen heights of scrolling) while its paragraph reveals. */
export const ABOUT_HOLD_VH = 90;
const BAND_VH = 16; // height of the blur band on the photo, in screen heights (vh)

const P1 = "I'm a BCA graduate and MERN Stack Developer with hands-on experience building full-stack web applications. I work across frontend development, backend functionality and database management, using technologies like React, Next.js, Node.js and MongoDB.";
const P2 = "I've built everything from a social media application to a multi-page academy website with its own admin panel and HR portal. I enjoy understanding how a product needs to work and finding practical ways to build it.";

/*
 * Renders multiple paragraphs as one continuous letter-by-letter reveal.
 * One CSS variable (--p, 0 to 1) on the wrapper drives every letter: each letter's opacity is a
 * CSS calc of --p, so scrolling updates a single style instead of hundreds of animated values.
 * Words are wrapped in nowrap spans so lines never break mid-word.
 */
function RevealParagraphs({
    texts,
    progress,
    rangeStart,
    rangeEnd,
}: {
    texts: string[];
    progress: MotionValue<number>;
    rangeStart: number;
    rangeEnd: number;
}) {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const set = (v: number) => ref.current?.style.setProperty("--p", v.toFixed(4));
        set(progress.get());
        return progress.on("change", set);
    }, [progress]);

    const total = texts.reduce((sum, t) => sum + t.length, 0);
    const gap   = (rangeEnd - rangeStart) / total;
    let globalIdx = 0;

    return (
        <div ref={ref} className="space-y-4" style={{ "--p": 0 } as CSSProperties}>
            {texts.map((text, ti) => {
                const words = text.split(" ");
                return (
                    <span key={ti} style={{ display: "block" }}>
                        {words.map((word, wi) => {
                            const letters = word.split("").map((char) => {
                                const i     = globalIdx++;
                                const start = rangeStart + i * gap;
                                const span  = Math.min(gap * 4, rangeEnd - start) || gap;
                                return (
                                    <span
                                        key={i}
                                        style={{ opacity: `clamp(0.12, calc(0.12 + 0.88 * (var(--p) - ${start.toFixed(4)}) / ${span.toFixed(4)}), 1)` }}
                                    >
                                        {char}
                                    </span>
                                );
                            });
                            const hasSpace = wi < words.length - 1;
                            if (hasSpace) globalIdx++; // advance past the space in the timeline
                            return (
                                <Fragment key={wi}>
                                    <span style={{ display: "inline-block", whiteSpace: "nowrap" }}>
                                        {letters}
                                    </span>
                                    {hasSpace && " "}
                                </Fragment>
                            );
                        })}
                    </span>
                );
            })}
        </div>
    );
}

export default function About() {
    const sectionRef = useRef<HTMLElement>(null);

    /*
     * Both effects follow the top edge of the next section (Main Project), because this
     * section is pinned: once it reaches its place it holds for ABOUT_HOLD_VH of scrolling
     * (a spacer in page.tsx), then Tools & Skills slides up over it.
     *
     * revealP: the paragraph reveals letter by letter during the hold, i.e. while that edge
     *   moves from (screen height + hold) up to the bottom of the screen.
     * exitP: blur band on the photo. It rides just above that edge, so the blur rises from
     *   the bottom as the section covers this one. 0 while the edge is at or below the bottom
     *   of the screen, 1 when it reaches the top. The photo itself never moves or resizes.
     * Both are tied to scroll, so scrolling back up plays them in reverse.
     */
    const revealP = useMotionValue(0);
    const exitP = useMotionValue(0);
    useEffect(() => {
        const update = () => {
            const next = document.getElementById("techstack");
            if (!next) return;
            const top = next.getBoundingClientRect().top;
            const vh = window.innerHeight;
            const hold = (ABOUT_HOLD_VH / 100) * vh;
            // Where that edge is when this section pins: its own height below the top of the
            // screen, or the screen height if this section is taller (it pins bottom-aligned).
            const pinned = Math.min(vh, sectionRef.current?.offsetHeight ?? vh);
            revealP.set(Math.min(1, Math.max(0, (pinned + hold - top) / hold)));
            exitP.set(Math.min(1, Math.max(0, 1 - top / vh)));
        };
        const raf = requestAnimationFrame(update);
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, [exitP, revealP]);
    const bandY = useTransform(exitP, (v) => `${(1 - v) * 100 - BAND_VH}vh`);
    const bandOpacity = useTransform(exitP, [0, 0.12], [0, 1]);

    return (
        <section
            ref={sectionRef}
            id="about"
            className="relative flex flex-col lg:flex-row min-h-[100svh] lg:min-h-screen w-full bg-transparent overflow-hidden"
            // Clips the pinned photo below to this section's box, so it only shows while About is on screen.
            style={{ clipPath: "inset(0)" }}
        >
            {/* Decorative background text */}
            <div className="absolute top-16 lg:top-32 left-0 w-full overflow-hidden leading-none opacity-[0.04] select-none pointer-events-none z-0">
                <div className="font-display font-black text-[18vw] whitespace-nowrap text-ivory">
                    ABOUT ME ABOUT ME
                </div>
            </div>

            {/* Text content */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="section-content flex-1 min-w-0 flex flex-col justify-center relative z-10 py-10 sm:py-20 lg:py-0 pr-4"
            >
                <div className="w-full max-w-[520px]">
                    <span className="text-gray-cool font-mono text-sm tracking-widest uppercase mb-4 block">
                        A little about me
                    </span>

                    <h2
                        className="font-display font-bold leading-tight mb-6 sm:mb-8"
                        style={{ fontSize: "clamp(1.75rem, 3vw, 3.1rem)" }}
                    >
                        I build websites, applications{" "}
                        <span className="text-gray-cool italic font-serif">and the systems that make them work</span>
                    </h2>

                    <div
                        className="space-y-4 text-gray-lighter leading-relaxed font-sans"
                        style={{ fontSize: "clamp(0.9rem, 1.4vw, 1.125rem)" }}
                    >
                        <RevealParagraphs
                            texts={[P1, P2]}
                            progress={revealP}
                            rangeStart={0}
                            rangeEnd={0.9}
                        />
                    </div>

                    <a
                        href="#featured"
                        className="cursor-target group inline-flex items-center gap-3 rounded-full bg-ivory text-charcoal font-semibold text-sm px-7 py-3.5 mt-8 sm:mt-10 hover:bg-white transition-colors"
                    >
                        Explore My Work
                        <svg className="w-4 h-4 transition-transform duration-300 group-hover:translate-y-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                        </svg>
                    </a>
                </div>
            </motion.div>

            {/*
              Desktop photo: pinned to the screen in the same spot as the hero photo, and seen
              only through this section (see clipPath above), so it stays put while the page scrolls.
            */}
            <div className="hidden lg:block relative" style={{ width: "50vw", flexShrink: 0 }}>
                <div className="fixed top-0 right-0 h-screen pointer-events-none overflow-hidden" style={{ width: "50%" }}>
                    <Image src={PHOTO} alt="Muhammed Rinshad" fill className="object-contain object-bottom" priority />
                    {/* Frosted band on the photo top, just under where Project highlights ends */}
                    <EdgeBlur targetId="highlights" edge="bottom" placement="below" />
                    {/* Frosted band: no blur at its top, full blur at the bottom where the next section meets it */}
                    <motion.div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0"
                        style={{
                            height: `${BAND_VH}vh`,
                            y: bandY,
                            opacity: bandOpacity,
                            backdropFilter: "blur(6px)",
                            WebkitBackdropFilter: "blur(6px)",
                            background: "linear-gradient(to bottom, rgba(26,26,29,0) 0%, rgba(26,26,29,0.15) 100%)",
                            maskImage: "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.25) 35%, rgba(0,0,0,0.7) 70%, #000 100%)",
                            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.25) 35%, rgba(0,0,0,0.7) 70%, #000 100%)",
                        }}
                    />
                </div>
            </div>
        </section>
    );
}
