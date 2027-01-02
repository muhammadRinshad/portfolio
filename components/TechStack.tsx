"use client";

import { useEffect, useRef, useState } from "react";
import { Chip, TwoTone } from "./site/ui";

type Category = "Frontend" | "Backend" | "Database" | "Tools";
type Tab = "All" | Category;

const SKILLS: { name: string; cat: Category }[] = [
    { name: "HTML5", cat: "Frontend" },
    { name: "CSS3", cat: "Frontend" },
    { name: "JavaScript", cat: "Frontend" },
    { name: "TypeScript", cat: "Frontend" },
    { name: "React", cat: "Frontend" },
    { name: "Next.js", cat: "Frontend" },
    { name: "Tailwind CSS", cat: "Frontend" },
    { name: "Framer Motion", cat: "Frontend" },
    { name: "Node.js", cat: "Backend" },
    { name: "Express.js", cat: "Backend" },
    { name: "REST APIs", cat: "Backend" },
    { name: "JWT", cat: "Backend" },
    { name: "Axios", cat: "Backend" },
    { name: "MongoDB", cat: "Database" },
    { name: "Cloudinary", cat: "Database" },
    { name: "Git", cat: "Tools" },
    { name: "GitHub", cat: "Tools" },
    { name: "Figma", cat: "Tools" },
    { name: "Vercel", cat: "Tools" },
    { name: "Netlify", cat: "Tools" },
    { name: "npm", cat: "Tools" },
    { name: "EmailJS", cat: "Tools" },
    { name: "Context API", cat: "Tools" },
];

const TABS: Tab[] = ["All", "Frontend", "Backend", "Database", "Tools"];
const count = (t: Tab) => (t === "All" ? SKILLS.length : SKILLS.filter((s) => s.cat === t).length);
const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

/*
 * First time the names come into view, they arrive one by one: each flips up into place in 3D,
 * like a card turning over from below, with a small springy overshoot. It plays once per visit
 * (no replay on scrolling back), and not at all for reduced motion.
 */
function useNamesEntrance(listRef: React.RefObject<HTMLUListElement | null>) {
    useEffect(() => {
        const list = listRef.current;
        if (!list || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const items = Array.from(list.children) as HTMLElement[];
        const r = list.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) return; // already on screen: leave as is

        const phone = window.matchMedia("(max-width: 767px)").matches;
        const depth = phone ? "600px" : "900px";
        const hidden = items.map((el) => el.animate([{ opacity: 0 }], { duration: 0, fill: "forwards" }));

        const play = () => {
            items.forEach((el, i) => {
                hidden[i].cancel();
                el.style.transformOrigin = "50% 100%";
                el.animate(
                    [
                        { opacity: 0, transform: `perspective(${depth}) rotateX(-92deg) translateY(18px)` },
                        { opacity: 1, transform: `perspective(${depth}) rotateX(14deg) translateY(0)`, offset: 0.6 },
                        { opacity: 1, transform: `perspective(${depth}) rotateX(-5deg) translateY(0)`, offset: 0.82 },
                        { opacity: 1, transform: `perspective(${depth}) rotateX(0deg) translateY(0)` },
                    ],
                    { duration: 820, delay: i * (phone ? 50 : 65), easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" },
                );
            });
        };

        const io = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting) return;
            io.disconnect();
            play();
        }, { rootMargin: "0px 0px -12% 0px" });
        io.observe(list);

        return () => {
            io.disconnect();
            hidden.forEach((a) => a.cancel());
        };
    }, [listRef]);
}

export default function TechStack() {
    const [tab, setTab] = useState<Tab>("All");
    const listRef = useRef<HTMLUListElement>(null);
    useNamesEntrance(listRef);

    return (
        <section id="techstack" className="relative bg-white text-ink">
            <div className="mx-auto flex max-w-[1440px] flex-col items-center gap-[30px] px-5 py-[30px] text-center lg:gap-10 lg:p-[60px]">
                <div className="flex flex-col items-center gap-5">
                    <Chip tone="light">Tools &amp; Skills</Chip>
                    <TwoTone first="Technologies" second="I work with" className="text-[40px] leading-[42px] lg:text-[64px] lg:leading-[64px]" />
                </div>

                <div className="flex flex-col items-center gap-8 lg:gap-[30px]">
                    <div data-reveal="" role="group" aria-label="Filter skills" className="flex max-w-[350px] flex-wrap justify-center gap-2 sm:max-w-none lg:gap-3">
                        {TABS.map((t) => {
                            const on = tab === t;
                            return (
                                <button
                                    key={t}
                                    type="button"
                                    aria-pressed={on}
                                    onClick={() => setTab(t)}
                                    className={`flex h-11 items-center gap-1.5 px-[14px] text-[16px] leading-6 lg:h-12 lg:gap-[10px] lg:px-6 lg:text-[18px] ${on ? "rounded-3xl bg-brand" : "rounded-lg bg-ink/10 hover:bg-ink/15"}`}
                                    style={{ transition: `background-color 0.45s ${EASE}, border-radius 0.45s ${EASE}` }}
                                >
                                    <span className="font-medium">{t}</span>
                                    <span className="text-ink/70">{count(t)}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Names never move; the chosen group turns green and the rest fade */}
                    <ul ref={listRef} className="flex max-w-[1320px] flex-wrap justify-center gap-x-4 gap-y-1 lg:gap-x-7 lg:gap-y-2">
                        {SKILLS.map((s) => {
                            const picked = tab !== "All" && s.cat === tab;
                            const faded = tab !== "All" && !picked;
                            return (
                                <li
                                    key={s.name}
                                    className={`text-[28px] font-bold leading-10 tracking-[-0.03em] lg:text-[48px] lg:leading-[56px] ${picked ? "text-brand-deep" : "text-ink/50"}`}
                                    style={{ opacity: faded ? 0.25 : 1, transition: `color 0.45s ${EASE}, opacity 0.45s ${EASE}` }}
                                >
                                    {s.name}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
        </section>
    );
}
