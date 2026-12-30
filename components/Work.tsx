"use client";

import { useRef, useEffect } from "react";

const projects = [
    {
        id: 2,
        title: "Marketing School",
        description: "A dedicated academy website section developed using Next.js.",
        image: "/projects/marketing%20school%20banner.webp",
        url: "https://www.harisandcoacademy.com/marketing-school",
    },
    {
        id: 3,
        title: "Design School",
        description: "A school website section presenting design programmes and related information.",
        image: "/projects/design%20school%20banner.webp",
        url: "https://www.harisandcoacademy.com/design-school",
    },
    {
        id: 4,
        title: "Tech School",
        description: "A dedicated website section for the academy's technology division.",
        image: "/projects/tech%20school%20banner.webp",
        url: "https://www.harisandcoacademy.com/tech-school",
    },
    {
        id: 5,
        title: "Music Playlist App",
        description: "A MERN Stack application built around music playlists and audio streaming.",
        image: "/projects/music%20play.webp",
        url: "https://musicplaylistfrontend.vercel.app/",
    },
    {
        id: 6,
        title: "Shopping Cart App",
        description: "A React-based e-commerce application with product browsing and cart functionality.",
        image: "/projects/shoping%20cart.webp",
        url: "https://shopping-cart-pzoa.vercel.app/",
    },
];

/* Scroll-driven slide + progress bar. Kept here (not in globals.css) so the CSS build can't drop it.
   The effect below adds these classes where supported and sets --work-x and animation-range. */
const WORK_CSS = `
.work-slide { animation: work-slide linear both; animation-timeline: --work; }
.work-bar { animation: work-bar linear both; animation-timeline: --work; }
@keyframes work-slide { from { transform: translate3d(0,0,0); } to { transform: translate3d(var(--work-x,0px),0,0); } }
@keyframes work-bar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
`;

export default function Work() {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const barRef = useRef<HTMLDivElement>(null);
    const counterRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const wrapper = wrapperRef.current;
        const track = trackRef.current;
        if (!wrapper || !track) return;

        /*
         * Layout (all native scrolling, no JS moving things vertically):
         *   wrapper height = one screen + maxTranslate + one screen
         *   panel = position: sticky, one screen tall
         * While the panel is stuck, the first maxTranslate px of scrolling slide the cards sideways.
         * The last screen of the wrapper is for Experience, which is pulled up by one screen
         * (page.tsx) and slides over the still-stuck panel.
         */
        let maxTranslate = 0;
        let lastW = 0;
        let lastH = 0;

        /*
         * Where supported (Safari 26+, Chrome 115+), the sideways slide and the progress bar are
         * CSS scroll-driven animations tied to this wrapper's scroll position. The browser runs
         * them in step with scrolling, so they stay smooth on phones, where scroll events arrive
         * late during momentum scrolling. Elsewhere the scroll listener below moves them.
         */
        const native = typeof CSS !== "undefined" && CSS.supports("animation-timeline: view()");
        const bar = barRef.current;
        if (native) {
            wrapper.style.setProperty("view-timeline-name", "--work");
            track.classList.add("work-slide");
            bar?.classList.add("work-bar");
        }

        const update = () => {
            const scrolled = -wrapper.getBoundingClientRect().top;
            const hP = maxTranslate > 0 ? Math.max(0, Math.min(1, scrolled / maxTranslate)) : 0;
            if (!native) {
                track.style.transform = `translate3d(${-hP * maxTranslate}px,0,0)`;
                if (bar) bar.style.transform = `scaleX(${hP})`;
            }
            if (counterRef.current) {
                const idx = Math.min(projects.length - 1, Math.floor(hP * projects.length));
                counterRef.current.textContent = `0${idx + 1} / 0${projects.length}`;
            }
        };

        const measure = () => {
            const w = window.innerWidth;
            const h = window.innerHeight;
            // Phones resize the viewport when the address bar hides/shows while scrolling.
            // Re-measuring then would change this section's height and make the page jump.
            if (w === lastW && Math.abs(h - lastH) < 160) return update();
            lastW = w;
            lastH = h;
            maxTranslate = Math.max(0, track.scrollWidth - w);
            wrapper.style.height = `calc(200svh + ${maxTranslate}px)`;
            if (native) {
                // Slide from when the wrapper's top reaches the screen top, for maxTranslate px.
                const range = `contain 0px contain ${maxTranslate}px`;
                track.style.setProperty("--work-x", `${-maxTranslate}px`);
                track.style.setProperty("animation-range", range);
                bar?.style.setProperty("animation-range", range);
            }
            update();
        };

        measure();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", measure);
        return () => {
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", measure);
        };
    }, []);

    return (
        <section id="work">
            <style dangerouslySetInnerHTML={{ __html: WORK_CSS }} />
            <div ref={wrapperRef} style={{ height: "200svh" }}>
                <div
                    className="sticky top-0"
                    style={{
                        height: "100svh",
                        zIndex: 20,
                        background: "var(--color-charcoal)",
                        overflow: "hidden",
                    }}
                >
                    {/* Section title */}
                    <div
                        className="absolute top-8 left-0 right-0 z-10 pointer-events-none"
                        style={{ paddingLeft: "clamp(0.75rem, 2.5vw, 2.5rem)" }}
                    >
                        <div className="flex items-center gap-4 mb-3">
                            <div className="h-[1px] w-8 bg-gray-cool" />
                            <span className="text-gray-cool font-mono text-xs tracking-widest uppercase">
                                Other projects
                            </span>
                        </div>
                        <h2
                            className="font-display font-black text-ivory leading-none"
                            style={{ fontSize: "clamp(1.8rem, 4vw, 3.8rem)" }}
                        >
                            MORE OF
                            <br />
                            <span className="text-gray-cool opacity-40">MY WORK</span>
                        </h2>
                        {/* Intro: hidden on short phone screens so it never runs into the cards */}
                        <p
                            className="hidden [@media(min-height:740px)]:block text-gray-lighter text-sm leading-relaxed mt-4"
                            style={{ maxWidth: "min(34ch, 34vw)", minWidth: "min(30ch, 85vw)" }}
                        >
                            Alongside the main HACA platform, I&apos;ve built smaller projects to explore different aspects of web development, from website interfaces to application functionality.
                        </p>
                    </div>

                    {/* Cards track */}
                    <div
                        ref={trackRef}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            height: "100%",
                            paddingLeft: "clamp(0.75rem, 2.5vw, 2.5rem)",
                            paddingRight: "clamp(0.75rem, 2.5vw, 2.5rem)",
                            gap: "28px",
                            willChange: "transform",
                        }}
                    >
                        {/* Left spacer — card-width on desktop, smaller on mobile */}
                        <div style={{ flexShrink: 0, width: "clamp(120px, 38vw, 680px)" }} />

                        {projects.map((project, index) => (
                            <a
                                key={project.id}
                                href={project.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group relative overflow-hidden rounded-3xl bg-charcoal-light cursor-pointer"
                                style={{
                                    flexShrink: 0,
                                    width: "min(80vw, calc(100svh - 130px))",
                                    aspectRatio: "1 / 1",
                                    display: "block",
                                    textDecoration: "none",
                                }}
                            >
                                <div
                                    className="absolute inset-0 bg-cover bg-center transition-transform duration-[1200ms] group-hover:scale-105"
                                    style={{
                                        backgroundImage: project.image
                                            ? `url(${project.image})`
                                            : "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
                                    }}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/20 to-transparent" />
                                <div className="absolute inset-0 bg-charcoal/10 group-hover:bg-charcoal/30 transition-colors duration-500" />

                                <div className="absolute top-7 left-7 flex items-center gap-3">
                                    <span className="font-mono text-[11px] text-ivory/40 tracking-[0.25em]">
                                        0{index + 1}
                                    </span>
                                    <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-widest uppercase text-emerald-400 bg-emerald-400/10 border border-emerald-400/30 px-5 py-2 rounded-full">
                                        <span className="relative flex h-2.5 w-2.5">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
                                        </span>
                                        Live
                                    </span>
                                </div>

                                <div className="absolute top-7 right-7 w-11 h-11 rounded-full border border-ivory/20 flex items-center justify-center opacity-0 group-hover:opacity-100 -rotate-45 group-hover:rotate-0 transition-all duration-500">
                                    <svg
                                        className="w-4 h-4 text-ivory"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M17 8l4 4m0 0l-4 4m4-4H3"
                                        />
                                    </svg>
                                </div>

                                <div className="absolute bottom-7 left-7 right-7">
                                    <h3
                                        className="font-display font-bold text-ivory leading-tight"
                                        style={{ fontSize: "clamp(1.2rem, 2.8vw, 2.2rem)" }}
                                    >
                                        {project.title}
                                    </h3>
                                    <p className="text-ivory/70 text-xs sm:text-sm leading-relaxed mt-2" style={{ maxWidth: "44ch" }}>
                                        {project.description}
                                    </p>
                                    <span className="inline-flex items-center gap-2 mt-4 rounded-full bg-ivory text-charcoal font-semibold text-xs px-5 py-2.5 transition-transform duration-300 group-hover:-translate-y-0.5">
                                        View Project
                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M17 7H8M17 7v9" />
                                        </svg>
                                    </span>
                                </div>
                            </a>
                        ))}
                    </div>

                    {/* Progress bar */}
                    <div
                        className="absolute bottom-8 left-0 right-0 flex items-center gap-4"
                        style={{
                            paddingLeft: "clamp(0.75rem, 2.5vw, 2.5rem)",
                            paddingRight: "clamp(0.75rem, 2.5vw, 2.5rem)",
                        }}
                    >
                        <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-gray-cool">
                            Scroll
                        </span>
                        <div className="flex-1 h-[1px] bg-ivory/10 relative overflow-hidden">
                            <div
                                ref={barRef}
                                className="absolute inset-0 bg-ivory origin-left"
                                style={{ transform: "scaleX(0)" }}
                            />
                        </div>
                        <span
                            ref={counterRef}
                            className="font-mono text-[10px] tracking-[0.25em] text-gray-cool tabular-nums"
                        >
                            01 / 0{projects.length}
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
}
