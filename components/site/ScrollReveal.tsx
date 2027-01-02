"use client";

import { useEffect } from "react";

/*
 * Plays each [data-reveal] element's entrance the first time it scrolls into view (once per
 * visit; scrolling back shows it as it is). Elements that arrive together go one after another,
 * in page order. The attribute's value picks the entrance:
 *   ""      fade and rise (default)
 *   "bar"   draws in from the left edge (Experience date bars)
 *   "left"  sweeps open from the left while sliding in (Education rows)
 *   "right" slides in from the right (Work cards)
 *   "wipe"  opens from the bottom while settling from a slight zoom (images)
 *   "lines" each child line rises from behind a mask, one after another (titles)
 * data-reveal-delay="ms" adds a fixed delay (used to chain the Experience bars).
 *
 * It uses the Web Animations API (not CSS transitions), so it never clashes with the hover
 * transitions elements already have, and once an entrance finishes the element is back to
 * its own styles. Lighter on phones; off for reduced motion.
 */
export default function ScrollReveal() {
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
        if (!els.length) return;

        const phone = window.matchMedia("(max-width: 767px)").matches;
        const STAGGER = phone ? 60 : 90;
        const SMOOTH = "cubic-bezier(0.22, 1, 0.36, 1)";
        const IN_OUT = "cubic-bezier(0.65, 0, 0.35, 1)";

        type Spec = { frames: Keyframe[]; duration: number; easing: string };
        const SPECS: Record<string, Spec> = {
            "": {
                frames: [{ opacity: 0, translate: `0 ${phone ? 14 : 24}px` }, { opacity: 1, translate: "0 0" }],
                duration: phone ? 500 : 700, easing: SMOOTH,
            },
            bar: {
                frames: [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }],
                duration: phone ? 650 : 800, easing: IN_OUT,
            },
            left: {
                frames: [
                    { opacity: 0, translate: `${phone ? -16 : -32}px 0`, clipPath: "inset(0 100% 0 0)" },
                    { opacity: 1, translate: "0 0", clipPath: "inset(0 0% 0 0)" },
                ],
                duration: phone ? 650 : 850, easing: SMOOTH,
            },
            right: {
                frames: [{ opacity: 0, translate: `${phone ? 40 : 90}px 0` }, { opacity: 1, translate: "0 0" }],
                duration: phone ? 600 : 850, easing: SMOOTH,
            },
            wipe: {
                frames: [{ clipPath: "inset(100% 0 0 0)", scale: "1.06" }, { clipPath: "inset(0% 0 0 0)", scale: "1" }],
                duration: phone ? 800 : 1100, easing: IN_OUT,
            },
            line: {
                frames: [
                    { clipPath: "inset(0 0 100% 0)", translate: "0 60%" },
                    { clipPath: "inset(0 0 0% 0)", translate: "0 0" },
                ],
                duration: phone ? 650 : 800, easing: SMOOTH,
            },
        };

        // "lines" animates the element's children; everything else animates the element itself
        const targets = (el: HTMLElement) =>
            el.dataset.reveal === "lines" ? (Array.from(el.children) as HTMLElement[]) : [el];
        const specOf = (el: HTMLElement) =>
            el.dataset.reveal === "lines" ? SPECS.line : SPECS[el.dataset.reveal ?? ""] ?? SPECS[""];

        const held = new Map<HTMLElement, Animation[]>();
        const hide = (el: HTMLElement) => {
            const s = specOf(el);
            const list = targets(el).map((t) => {
                const a = t.animate([s.frames[0]], { duration: 0, fill: "forwards" });
                a.id = "reveal";
                return a;
            });
            held.set(el, list);
        };
        const show = (el: HTMLElement, delay: number) => {
            held.get(el)?.forEach((a) => a.cancel());
            held.delete(el);
            const s = specOf(el);
            const extra = Number(el.dataset.revealDelay) || 0;
            targets(el).forEach((t, i) => {
                const a = t.animate(s.frames, {
                    duration: s.duration,
                    delay: delay + extra + i * 120,
                    easing: s.easing,
                    fill: "backwards",
                });
                a.id = "reveal";
            });
        };

        // start hidden, except anything already on screen
        const vh = window.innerHeight;
        for (const el of els) {
            const r = el.getBoundingClientRect();
            if (r.top > vh || r.bottom < 0) hide(el);
        }

        const io = new IntersectionObserver(
            (entries) => {
                const entering = entries
                    .filter((e) => e.isIntersecting && held.has(e.target as HTMLElement))
                    .map((e) => e.target as HTMLElement)
                    .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
                // chained elements (with their own delay) don't take a stagger slot
                let slot = 0;
                entering.forEach((el) => {
                    show(el, el.dataset.revealDelay ? 0 : slot++ * STAGGER);
                    io.unobserve(el);
                });
            },
            { rootMargin: "0px 0px -8% 0px" },
        );
        els.forEach((el) => io.observe(el));

        return () => {
            io.disconnect();
            els.forEach((el) => targets(el).forEach((t) => t.getAnimations().forEach((a) => { if (a.id === "reveal") a.cancel(); })));
        };
    }, []);

    return null;
}
