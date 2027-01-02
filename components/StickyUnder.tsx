"use client";

import { useEffect, useRef } from "react";

/** How far the covered content fades and shrinks once fully covered. */
const FADE_TO = 0.35;
const SCALE_TO = 0.92;

/**
 * Pins its content once the content's bottom reaches the bottom of the screen, so the
 * next section can slide up over it like a stacked card. Works for content taller than
 * the screen too: it scrolls normally until its bottom is in view, then holds.
 * While it is being covered, the content fades and zooms out a little; pass a background
 * className matching the content so no other colour shows around it as it shrinks.
 */
export default function StickyUnder({ children, className = "" }: { children: React.ReactNode; className?: string }) {
    const ref = useRef<HTMLDivElement>(null);
    const innerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = ref.current;
        const inner = innerRef.current;
        if (!el || !inner) return;
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let raf = 0;
        let cur = 0; // the value shown, gliding toward the scroll target for a smooth feel

        const place = () => {
            el.style.top = `${Math.min(0, window.innerHeight - el.offsetHeight)}px`;
        };
        const cover = () => {
            raf = 0;
            const next = el.nextElementSibling as HTMLElement | null;
            if (!next || still) return;
            const vh = window.innerHeight;
            // 0 while the next section is below the screen, 1 once its top reaches the top
            const t = Math.min(1, Math.max(0, (vh - next.getBoundingClientRect().top) / vh));
            const target = t * t * (3 - 2 * t); // eased: starts and ends gently
            cur += (target - cur) * 0.14;
            if (Math.abs(target - cur) < 0.001) cur = target;
            inner.style.opacity = cur ? (1 - (1 - FADE_TO) * cur).toFixed(3) : "";
            inner.style.transform = cur ? `scale(${(1 - (1 - SCALE_TO) * cur).toFixed(4)})` : "";
            if (cur !== target) raf = requestAnimationFrame(cover);
        };
        const onScroll = () => { if (!raf) raf = requestAnimationFrame(cover); };

        place();
        cover();
        const ro = new ResizeObserver(place);
        ro.observe(el);
        window.addEventListener("resize", place);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            ro.disconnect();
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", place);
            window.removeEventListener("scroll", onScroll);
        };
    }, []);

    return (
        <div ref={ref} className={`sticky top-0 ${className}`} style={{ zIndex: 0 }}>
            <div ref={innerRef} className="origin-[50%_60%] will-change-transform">
                {children}
            </div>
        </div>
    );
}
