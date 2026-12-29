"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type CSSProperties } from "react";
import {
    motion, useInView, useReducedMotion, useMotionValue, useSpring, useScroll,
    useVelocity, useTransform, useAnimationFrame,
} from "framer-motion";

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Live media-query match (false during server render). */
export function useMedia(query: string) {
    return useSyncExternalStore(
        (cb) => {
            const mq = window.matchMedia(query);
            mq.addEventListener("change", cb);
            return () => mq.removeEventListener("change", cb);
        },
        () => window.matchMedia(query).matches,
        () => false,
    );
}

/* ───────── Grain ───────── */

const NOISE =
    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

/** Film grain overlay. `fixed` covers the viewport; otherwise it fills its parent. */
export function Grain({ fixed = false, opacity = 0.07 }: { fixed?: boolean; opacity?: number }) {
    return (
        <>
            <style>{`@keyframes haca-grain{0%,100%{transform:translate(0,0)}20%{transform:translate(-3%,2%)}40%{transform:translate(2%,-3%)}60%{transform:translate(-2%,-1%)}80%{transform:translate(3%,3%)}}
@media (prefers-reduced-motion: reduce){.haca-grain{animation:none!important}}`}</style>
            <div
                aria-hidden="true"
                className={`${fixed ? "fixed" : "absolute"} pointer-events-none haca-grain`}
                style={{
                    inset: "-10%",
                    zIndex: fixed ? 65 : 1,
                    opacity,
                    backgroundImage: NOISE,
                    mixBlendMode: "overlay",
                    animation: "haca-grain 1.2s steps(5) infinite",
                }}
            />
        </>
    );
}

/* ───────── Text ───────── */

/** Words slide up through a mask as they enter the viewport. */
export function MaskWords({
    text, delay = 0, stagger = 0.035, className = "", style, immediate = false,
}: { text: string; delay?: number; stagger?: number; className?: string; style?: CSSProperties; immediate?: boolean }) {
    const reduce = useReducedMotion();
    const words = text.split(" ");
    // The wrapper is what gets observed: the hidden words sit outside their masks,
    // so an observer on them would never see them intersect.
    return (
        <motion.span
            className={className}
            style={style}
            aria-label={text}
            initial={reduce ? false : "hidden"}
            {...(immediate ? { animate: "show" } : { whileInView: "show", viewport: { once: true, amount: 0.3 } })}
        >
            {words.map((w, i) => (
                <span key={i} aria-hidden="true" className="inline-block overflow-hidden align-bottom" style={{ paddingBottom: "0.08em", marginBottom: "-0.08em" }}>
                    <motion.span
                        className="inline-block"
                        variants={{
                            hidden: { y: "110%" },
                            show: { y: 0, transition: { duration: 0.85, ease, delay: delay + i * stagger } },
                        }}
                    >
                        {w}
                    </motion.span>
                    {i < words.length - 1 ? "\u00A0" : null}
                </span>
            ))}
        </motion.span>
    );
}

/** Each character rises through a mask, one after another. */
export function RiseLetters({ text, className = "", delay = 0 }: { text: string; className?: string; delay?: number }) {
    const reduce = useReducedMotion();
    return (
        <motion.span
            className={className}
            aria-label={text}
            initial={reduce ? false : "hidden"}
            whileInView="show"
            viewport={{ once: true, amount: 0.4 }}
        >
            {text.split("").map((ch, i) => (
                <span key={i} aria-hidden="true" className="inline-block overflow-hidden align-bottom" style={{ paddingBottom: "0.12em", marginBottom: "-0.12em" }}>
                    <motion.span
                        className="inline-block"
                        variants={{
                            hidden: { y: "115%" },
                            show: { y: 0, transition: { duration: 0.8, ease, delay: delay + i * 0.028 } },
                        }}
                    >
                        {ch}
                    </motion.span>
                </span>
            ))}
        </motion.span>
    );
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+/<>";

/** Characters scramble briefly before settling on the real text. */
export function ScrambleText({ text, className = "", delay = 0 }: { text: string; className?: string; delay?: number }) {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true, amount: 0.8 });
    const reduce = useReducedMotion();
    const [out, setOut] = useState(text);

    useEffect(() => {
        if (!inView || reduce) return;
        let frame = 0;
        const total = 22;
        let id: ReturnType<typeof setInterval> | undefined;
        const startT = setTimeout(() => {
            id = setInterval(() => {
                frame++;
                const settled = Math.floor((frame / total) * text.length);
                setOut(
                    text
                        .split("")
                        .map((c, i) => (i < settled || c === " " ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
                        .join(""),
                );
                if (frame >= total) {
                    clearInterval(id);
                    setOut(text);
                }
            }, 32);
        }, delay * 1000);
        return () => {
            clearTimeout(startT);
            if (id) clearInterval(id);
        };
    }, [inView, reduce, text, delay]);

    return (
        <span ref={ref} className={className} aria-label={text}>
            <span aria-hidden="true">{out}</span>
        </span>
    );
}

/* ───────── Numbers ───────── */

/** Odometer: each digit spins into place when the number enters the viewport. */
export function Odometer({ value, suffix = "" }: { value: number; suffix?: string }) {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true, amount: 0.6 });
    const reduce = useReducedMotion();
    const digits = String(value).split("").map(Number);

    return (
        <span ref={ref} className="inline-flex tabular-nums" style={{ lineHeight: 1 }} aria-label={`${value}${suffix}`}>
            {digits.map((d, i) => (
                <span key={i} aria-hidden="true" className="relative inline-block overflow-hidden" style={{ height: "1em" }}>
                    <motion.span
                        className="flex flex-col"
                        initial={{ y: "0em" }}
                        animate={inView || reduce ? { y: `-${d + 10}em` } : undefined}
                        transition={reduce ? { duration: 0 } : { duration: 1.6 + i * 0.25, ease: [0.16, 1, 0.3, 1], delay: 0.1 + i * 0.08 }}
                    >
                        {Array.from({ length: 20 }, (_, k) => (
                            <span key={k} style={{ height: "1em" }}>
                                {k % 10}
                            </span>
                        ))}
                    </motion.span>
                </span>
            ))}
            <span aria-hidden="true">{suffix}</span>
        </span>
    );
}

/** A streak of light that crosses its parent once when it scrolls into view. */
export function LightSweep() {
    const reduce = useReducedMotion();
    if (reduce) return null;
    return (
        <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 z-10"
            style={{ width: "35%", background: "linear-gradient(100deg, transparent, rgba(147,197,253,0.16), transparent)" }}
            initial={{ left: "-40%" }}
            whileInView={{ left: "120%" }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 1.6, ease: "easeInOut", delay: 0.5 }}
        />
    );
}

/* ───────── Pointer ───────── */

/** Card with a soft light that follows the pointer. */
export function Spotlight({
    children, className = "", style, color = "rgba(59,130,246,0.18)",
}: { children: ReactNode; className?: string; style?: CSSProperties; color?: string }) {
    const ref = useRef<HTMLDivElement>(null);
    const onMove = (e: React.PointerEvent) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    return (
        <div ref={ref} onPointerMove={onMove} className={`group/spot relative overflow-hidden ${className}`} style={style}>
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 group-hover/spot:opacity-100 transition-opacity duration-500"
                style={{ background: `radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), ${color}, transparent 45%)` }}
            />
            <div className="relative h-full">{children}</div>
        </div>
    );
}

/** Wrapper that leans toward the pointer. */
export function Magnetic({ children, strength = 0.3, className = "" }: { children: ReactNode; strength?: number; className?: string }) {
    const ref = useRef<HTMLDivElement>(null);
    const reduce = useReducedMotion();
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const sx = useSpring(x, { stiffness: 200, damping: 15, mass: 0.3 });
    const sy = useSpring(y, { stiffness: 200, damping: 15, mass: 0.3 });

    const onMove = (e: React.PointerEvent) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = ref.current!.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const reset = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div ref={ref} onPointerMove={onMove} onPointerLeave={reset} className={`inline-block ${className}`} style={{ x: sx, y: sy }}>
            {children}
        </motion.div>
    );
}

/* ───────── Marquee ───────── */

const wrap = (min: number, max: number, v: number) => {
    const r = max - min;
    return ((((v - min) % r) + r) % r) + min;
};

/** Endless row that speeds up with scroll velocity. */
export function Marquee({ children, speed = 3 }: { children: ReactNode; speed?: number }) {
    const reduce = useReducedMotion();
    const baseX = useMotionValue(0);
    const { scrollY } = useScroll();
    const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
    const boost = useTransform(velocity, [-1500, 0, 1500], [6, 0, 6], { clamp: false });
    const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);

    useAnimationFrame((_, delta) => {
        if (reduce) return;
        baseX.set(baseX.get() + speed * (delta / 1000) * (1 + Math.abs(boost.get())));
    });

    return (
        <div className="overflow-hidden" style={{ maskImage: "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)", WebkitMaskImage: "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)" }}>
            <motion.div className="flex w-max" style={{ x }}>
                <div className="flex shrink-0">{children}</div>
                <div className="flex shrink-0" aria-hidden="true">{children}</div>
            </motion.div>
        </div>
    );
}
