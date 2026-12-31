"use client";

import { useEffect, useRef } from "react";

/**
 * Frosted band on a pinned photo, riding along the edge of another section as it scrolls
 * (same look as the blur at the bottom of the About photo). Full blur right at the edge,
 * fading to none away from it.
 *
 * Place it inside the photo's fixed, full-screen container.
 * - targetId: the section whose edge the band follows.
 * - edge: which edge of that section ("top" or "bottom").
 * - placement: "above" puts the band just above that edge, "below" just under it.
 * - tint: a faint dark wash with the blur; turn it off over light backgrounds.
 */
export default function EdgeBlur({
    targetId,
    edge,
    placement,
    heightVh = 16,
    tint = true,
}: {
    targetId: string;
    edge: "top" | "bottom";
    placement: "above" | "below";
    heightVh?: number;
    tint?: boolean;
}) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        let raf = 0;
        const update = () => {
            raf = 0;
            const target = document.getElementById(targetId);
            if (!target) return;
            const r = target.getBoundingClientRect();
            const vh = window.innerHeight;
            const h = (heightVh / 100) * vh;
            const y = edge === "top" ? r.top : r.bottom;
            el.style.transform = `translate3d(0, ${placement === "above" ? y - h : y}px, 0)`;
            // ease in as the edge comes onto the screen, so the band never pops in
            const onScreen = placement === "above" ? (vh - y) / (0.12 * vh) : (y + h) / (0.12 * vh);
            el.style.opacity = String(Math.max(0, Math.min(1, onScreen)));
            el.style.visibility = y < -h || y > vh + h ? "hidden" : "";
        };
        const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
        update();
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
        };
    }, [targetId, edge, placement, heightVh]);

    // Strongest at the edge: the bottom of the band when above it, the top when below it.
    const dir = placement === "above" ? "to bottom" : "to top";
    const mask = `linear-gradient(${dir}, transparent 0%, rgba(0,0,0,0.25) 35%, rgba(0,0,0,0.7) 70%, #000 100%)`;

    return (
        <div
            ref={ref}
            aria-hidden="true"
            className="absolute inset-x-0 top-0 pointer-events-none"
            style={{
                height: `${heightVh}vh`,
                opacity: 0,
                backdropFilter: "blur(6px)",
                WebkitBackdropFilter: "blur(6px)",
                background: tint ? `linear-gradient(${dir}, rgba(26,26,29,0) 0%, rgba(26,26,29,0.15) 100%)` : undefined,
                maskImage: mask,
                WebkitMaskImage: mask,
                willChange: "transform",
            }}
        />
    );
}
