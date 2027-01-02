"use client";

import { useEffect, useRef } from "react";

const DURATION = 1400; // ms

/**
 * A number that counts up from 0 to `to` the first time it scrolls into view (once per visit). The final number is in the HTML from the start (for search engines and
 * no-JS), and it stays put for reduced motion.
 */
export default function CountUp({ to }: { to: number }) {
    const ref = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        let raf = 0;
        const set = (n: number) => { el.textContent = String(n); };
        const run = () => {
            cancelAnimationFrame(raf);
            const t0 = performance.now();
            const step = (now: number) => {
                const t = Math.min(1, (now - t0) / DURATION);
                set(Math.round(to * (1 - Math.pow(1 - t, 3)))); // ease out: fast, then settles
                if (t < 1) raf = requestAnimationFrame(step);
            };
            raf = requestAnimationFrame(step);
        };

        // start from 0 unless it is already on screen
        const r = el.getBoundingClientRect();
        if (r.top > window.innerHeight || r.bottom < 0) set(0);

        const io = new IntersectionObserver(
            ([e]) => {
                if (!e.isIntersecting) return;
                io.disconnect();
                run();
            },
            { rootMargin: "0px 0px -8% 0px" },
        );
        io.observe(el);
        return () => { io.disconnect(); cancelAnimationFrame(raf); };
    }, [to]);

    return (
        <span ref={ref} className="tabular-nums">
            {to}
        </span>
    );
}
