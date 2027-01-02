"use client";

import { useEffect } from "react";

/*
 * Fades and lifts every [data-reveal] element in the first time it scrolls into view (once per
 * visit; scrolling back shows it as it is). Elements that arrive together go one after another,
 * in page order.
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
        const DIST = phone ? 14 : 24;
        const DUR = phone ? 500 : 700;
        const STAGGER = phone ? 60 : 90;
        const HIDDEN: Keyframe = { opacity: 0, translate: `0 ${DIST}px` };
        const SHOWN: Keyframe = { opacity: 1, translate: "0 0" };

        const held = new Map<HTMLElement, Animation>();
        const hide = (el: HTMLElement) => {
            if (held.has(el)) return;
            el.getAnimations().forEach((a) => { if (a.id === "reveal") a.cancel(); });
            const a = el.animate([HIDDEN], { duration: 0, fill: "forwards" });
            a.id = "reveal";
            held.set(el, a);
        };
        const show = (el: HTMLElement, delay: number) => {
            held.get(el)?.cancel();
            held.delete(el);
            const a = el.animate([HIDDEN, SHOWN], { duration: DUR, delay, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" });
            a.id = "reveal";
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
                entering.forEach((el, i) => { show(el, i * STAGGER); io.unobserve(el); });
            },
            { rootMargin: "0px 0px -8% 0px" },
        );
        els.forEach((el) => io.observe(el));

        return () => {
            io.disconnect();
            els.forEach((el) => el.getAnimations().forEach((a) => { if (a.id === "reveal") a.cancel(); }));
        };
    }, []);

    return null;
}
