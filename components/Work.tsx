"use client";

import { useEffect, useRef } from "react";
import ShimmerImage from "./site/ShimmerImage";
import { Chip } from "./site/ui";

const PROJECTS = [
    {
        name: "Marketing School",
        text: "A dedicated academy website section developed using Next.js.",
        href: "https://www.harisandcoacademy.com/marketing-school",
        cover: "/design/marketing-school.webp",
    },
    {
        name: "Design School",
        text: "A school website section presenting design programmes and related information.",
        href: "https://www.harisandcoacademy.com/design-school",
        cover: "/design/design-school.webp",
    },
    {
        name: "Tech School",
        text: "A dedicated website section for the academy's technology division.",
        href: "https://www.harisandcoacademy.com/tech-school",
        cover: "/projects/tech%20school%20banner.webp",
    },
    {
        name: "Music Playlist App",
        text: "A MERN Stack application built around music playlists and audio streaming.",
        href: "https://musicplaylistfrontend.vercel.app/",
        cover: "/projects/music%20play.webp",
    },
    {
        name: "Shopping Cart App",
        text: "A React-based e-commerce application with product browsing and cart functionality.",
        href: "https://shopping-cart-pzoa.vercel.app/",
        cover: "/projects/shoping%20cart.webp",
    },
];

/* Scroll-driven slide, where the browser supports it (Chrome 115+, Safari 26+): it stays in
   step with momentum scrolling on phones. Elsewhere a scroll listener moves the row. */
const WORK_CSS = `
.work-slide { animation: work-slide linear both; animation-timeline: --work; }
@keyframes work-slide { from { transform: translate3d(0,0,0); } to { transform: translate3d(var(--work-x,0px),0,0); } }
`;

/*
 * Vertical scrolling moves the cards sideways: the panel (header + cards) holds in place
 * while the first maxX px of scrolling slide the row to its last card; it then stays pinned
 * while the Tools section slides up over it (like About over the hero). The wrapper is
 * 2 × panel height + maxX tall, and the section's bottom margin is −panel height so the next
 * section overlaps that last stretch.
 */
export default function Work() {
    const sectionRef = useRef<HTMLElement>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLUListElement>(null);

    useEffect(() => {
        const wrapper = wrapperRef.current;
        const panel = panelRef.current;
        const track = trackRef.current;
        if (!wrapper || !panel || !track) return;

        const native = typeof CSS !== "undefined" && CSS.supports("animation-timeline: view()");
        if (native) {
            wrapper.style.setProperty("view-timeline-name", "--work");
            track.classList.add("work-slide");
        }

        let maxX = 0, pinTop = 0, lastW = 0, lastH = 0;

        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let ph = 0;
        let cur = 0, coverRaf = 0; // cover effect value, gliding toward its scroll target
        const glide = () => {
            coverRaf = 0;
            const scrolled = pinTop - wrapper.getBoundingClientRect().top;
            const t = ph > 0 ? Math.min(1, Math.max(0, (scrolled - maxX) / ph)) : 0;
            const target = t * t * (3 - 2 * t); // eased: starts and ends gently
            cur += (target - cur) * 0.14;
            if (Math.abs(target - cur) < 0.001) cur = target;
            panel.style.opacity = cur ? (1 - 0.65 * cur).toFixed(3) : "";
            panel.style.transform = cur ? `scale(${(1 - 0.08 * cur).toFixed(4)})` : "";
            if (cur !== target) coverRaf = requestAnimationFrame(glide);
        };
        const update = () => {
            const scrolled = pinTop - wrapper.getBoundingClientRect().top;
            if (!native) {
                const p = maxX > 0 ? Math.min(1, Math.max(0, scrolled / maxX)) : 0;
                track.style.transform = `translate3d(${-p * maxX}px,0,0)`;
            }
            // while Tools slides over the pinned panel, the panel fades and zooms out a little
            if (!still && !coverRaf) coverRaf = requestAnimationFrame(glide);
        };

        const measure = () => {
            const w = window.innerWidth, h = window.innerHeight;
            // phones resize the viewport as the address bar hides; re-measuring then would jump
            if (w === lastW && Math.abs(h - lastH) < 160) return update();
            lastW = w; lastH = h;
            maxX = Math.max(0, track.scrollWidth - w);
            ph = panel.offsetHeight;
            pinTop = Math.min(0, h - ph); // taller than the screen: hold with its bottom in view
            panel.style.top = `${pinTop}px`;
            wrapper.style.height = `${ph * 2 + maxX}px`;
            if (sectionRef.current) sectionRef.current.style.marginBottom = `${-ph}px`;
            if (native) {
                const start = Math.max(0, ph - h);
                track.style.setProperty("--work-x", `${-maxX}px`);
                track.style.setProperty("animation-range", `contain ${start}px contain ${start + maxX}px`);
            }
            update();
        };

        measure();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", measure);
        return () => {
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", measure);
            cancelAnimationFrame(coverRaf);
        };
    }, []);

    return (
        <section ref={sectionRef} id="work" className="bg-ink text-off">
            <style dangerouslySetInnerHTML={{ __html: WORK_CSS }} />
            <div ref={wrapperRef}>
                <div ref={panelRef} className="sticky top-0 flex origin-[50%_60%] min-h-[100svh] flex-col justify-center overflow-hidden py-[30px] lg:py-10">
                    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[30px] px-5 lg:flex-row lg:items-end lg:justify-between lg:px-[60px]">
                        <div className="flex flex-col items-start gap-5">
                            <Chip>Other projects</Chip>
                            <h2 data-reveal="" className="text-[40px] font-medium leading-[42px] tracking-[-0.04em] lg:w-[421px] lg:text-[64px] lg:leading-[64px]">
                                More of my work
                            </h2>
                        </div>
                        <p data-reveal="" className="text-[18px] leading-7 text-body-dark lg:w-[480px] lg:text-[20px] lg:leading-[30px]">
                            Alongside the main HACA platform, I&apos;ve built smaller projects to explore different aspects of web development, from
                            website interfaces to application functionality.
                        </p>
                    </div>

                    {/* The row slides sideways as the page scrolls down */}
                    <ul
                        ref={trackRef}
                        className="mt-[30px] flex w-max gap-4 px-5 will-change-transform lg:mt-10 lg:gap-10 lg:px-[max(60px,calc((100vw-1320px)/2))]"
                    >
                {PROJECTS.map((p) => (
                    <li key={p.name} data-reveal="right" className="w-[260px] shrink-0 lg:w-[400px]">
                        <a href={p.href} target="_blank" rel="noopener noreferrer" className="group flex flex-col gap-6">
                            <div className="relative aspect-[300/260] overflow-hidden bg-panel lg:aspect-[480/408]">
                                <ShimmerImage
                                    src={p.cover}
                                    alt=""
                                    fill
                                    sizes="(min-width: 1024px) 400px, 260px"
                                    className="object-cover duration-[400ms] ease-out group-hover:scale-110"
                                />
                            </div>
                            <div className="flex flex-col gap-3">
                                <h3 className="text-[24px] font-medium leading-8 tracking-[-0.02em] lg:text-[32px] lg:leading-[1.2]">{p.name}</h3>
                                <p className="min-h-[72px] text-[16px] leading-6 text-mute transition-colors duration-[400ms] group-hover:text-off lg:min-h-[52px] lg:max-w-[440px] lg:text-[18px] lg:leading-[26px]">
                                    {p.text}
                                </p>
                            </div>
                            <span className="self-start border border-off bg-off px-6 py-[14px] text-[16px] font-medium leading-6 text-ink transition-colors duration-[400ms] ease-out group-hover:border-brand group-hover:bg-brand">
                                View Project
                            </span>
                        </a>
                    </li>
                ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}
