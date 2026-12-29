"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";

export const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** HACA brand blue, taken from the academy's banner. */
export const BRAND = "#3B82F6";

export function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true, amount: 0.6 });
    const reduce = useReducedMotion();

    // Reset to 0 before paint so the count-up starts from zero once it scrolls into view.
    useLayoutEffect(() => {
        if (!reduce && ref.current && !inView) ref.current.textContent = `0${suffix}`;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const el = ref.current;
        if (!inView || !el) return;
        if (reduce) {
            el.textContent = `${value}${suffix}`;
            return;
        }
        const controls = animate(0, value, {
            duration: 1.6,
            ease,
            onUpdate: (v) => {
                el.textContent = `${Math.round(v)}${suffix}`;
            },
        });
        return () => controls.stop();
    }, [inView, value, suffix, reduce]);

    // Server/initial render shows the final value so it reads correctly without JS.
    return (
        <span ref={ref} className="tabular-nums" aria-label={`${value}${suffix}`}>
            {`${value}${suffix}`}
        </span>
    );
}

export function LiveDot() {
    return (
        <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
        </span>
    );
}

export function ArrowUpRight({ className = "w-4 h-4" }: { className?: string }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M9 7h8v8" />
        </svg>
    );
}

export function ArrowRight({ className = "w-4 h-4" }: { className?: string }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
        </svg>
    );
}

/** Browser window frame around the HACA visual, with floating feature toasts. */
export function BrowserMock({ url = "harisandcoacademy.com" }: { url?: string }) {
    return (
        <div
            className="relative rounded-2xl overflow-hidden"
            style={{
                border: "1px solid rgba(255,255,255,0.1)",
                background: "#0B1226",
                boxShadow: `0 40px 120px -30px ${BRAND}66, 0 0 0 1px rgba(255,255,255,0.03)`,
            }}
        >
            {/* Chrome */}
            <div
                className="flex items-center gap-3 px-4 py-3"
                style={{ background: "rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}
            >
                <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
                </div>
                <div
                    className="flex-1 flex items-center justify-center gap-2 rounded-md py-1 font-mono text-[10px] sm:text-[11px] text-ivory/50 truncate"
                    style={{ background: "rgba(0,0,0,0.3)" }}
                >
                    <svg className="w-3 h-3 text-emerald-400 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M12 1a5 5 0 00-5 5v4H6a2 2 0 00-2 2v9a2 2 0 002 2h12a2 2 0 002-2v-9a2 2 0 00-2-2h-1V6a5 5 0 00-5-5zm-3 9V6a3 3 0 116 0v4H9z" />
                    </svg>
                    {url}
                </div>
            </div>

            {/* Viewport */}
            <div className="relative" style={{ aspectRatio: "16 / 10" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src="/projects/haca%20banner.webp"
                    alt="HACA wordmark on the academy's blue background"
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{ objectPosition: "center 55%" }}
                />
                <div
                    className="absolute inset-0"
                    style={{ background: "linear-gradient(to top, rgba(11,18,38,0.85) 0%, transparent 45%)" }}
                />
                <div className="absolute left-4 right-4 bottom-4 sm:left-6 sm:bottom-6 flex flex-wrap gap-2">
                    {["Tech", "Marketing", "Design"].map((s) => (
                        <span
                            key={s}
                            className="font-mono text-[9px] sm:text-[10px] tracking-widest uppercase text-ivory/80 px-3 py-1 rounded-full backdrop-blur-md"
                            style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)" }}
                        >
                            {s}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}

export function Toast({ icon, title, sub }: { icon: string; title: string; sub: string }) {
    return (
        <div
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 backdrop-blur-xl"
            style={{
                background: "rgba(26,26,29,0.82)",
                border: "1px solid rgba(255,255,255,0.1)",
                boxShadow: "0 20px 50px -20px rgba(0,0,0,0.8)",
            }}
        >
            <span
                className="flex items-center justify-center w-8 h-8 rounded-lg text-sm shrink-0"
                style={{ background: `${BRAND}26`, color: BRAND }}
                aria-hidden="true"
            >
                {icon}
            </span>
            <span className="flex flex-col leading-tight">
                <span className="text-[12px] font-semibold text-ivory whitespace-nowrap">{title}</span>
                <span className="font-mono text-[10px] text-ivory/45 whitespace-nowrap">{sub}</span>
            </span>
        </div>
    );
}
