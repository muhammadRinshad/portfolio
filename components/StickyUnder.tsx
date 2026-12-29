"use client";

import { useEffect, useRef } from "react";

/**
 * Pins its content once the content's bottom reaches the bottom of the screen, so the
 * next section can slide up over it like a stacked card. Works for content taller than
 * the screen too: it scrolls normally until its bottom is in view, then holds.
 */
export default function StickyUnder({ children }: { children: React.ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const update = () => {
            el.style.top = `${Math.min(0, window.innerHeight - el.offsetHeight)}px`;
        };
        update();
        const ro = new ResizeObserver(update);
        ro.observe(el);
        window.addEventListener("resize", update);
        return () => {
            ro.disconnect();
            window.removeEventListener("resize", update);
        };
    }, []);

    return (
        <div ref={ref} className="sticky top-0" style={{ zIndex: 0 }}>
            {children}
        </div>
    );
}
