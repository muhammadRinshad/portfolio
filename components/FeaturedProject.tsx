"use client";

import { useEffect, useRef, useState } from "react";
import ShimmerImage from "./site/ShimmerImage";
import { AnimatePresence, motion } from "framer-motion";
import { pageGroups, SITE } from "@/lib/haca";
import { Chip, SquareButton, Tag } from "./site/ui";

const TECH = ["Next.js", "React", "Node.js", "MongoDB", "TypeScript"];

const WORKED_ON = [
    {
        title: "Public Website",
        text: "Developed and maintained a website with 73+ pages across three academy divisions. The work includes school pages, course pages, campaign landing pages and local SEO pages, along with metadata and structured data implementation.",
    },
    {
        title: "Admin CMS",
        text: "Built an admin dashboard that allows the content team to manage blogs, courses, mentors, placements and events without editing website code.",
    },
    {
        title: "HR Careers Portal",
        text: "Developed an internal portal where the HR team can manage departments and job openings. It also handles applications and private resume storage with time-limited download links.",
    },
];

const SHOWN = 12; // names shown before "Explore all pages"
const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

function Accordion() {
    const [open, setOpen] = useState(0);
    return (
        <div className="flex w-full max-w-[783px] flex-col gap-2">
            {WORKED_ON.map((item, i) => {
                const isOpen = open === i;
                return (
                    <div key={item.title} className={`transition-colors duration-[400ms] ${isOpen ? "bg-off" : "bg-panel"}`}>
                        <h4>
                            <button
                                type="button"
                                aria-expanded={isOpen}
                                aria-controls={`worked-${i}`}
                                onClick={() => setOpen(isOpen ? -1 : i)}
                                className="flex w-full items-center gap-4 p-5 text-left text-[24px] font-medium leading-8 tracking-[-0.02em] lg:px-8 lg:py-7 lg:text-[36px] lg:leading-[44px]"
                            >
                                <span className={`flex-1 transition-colors duration-[400ms] ${isOpen ? "text-ink" : "text-white"}`}>{item.title}</span>
                                <span aria-hidden="true" className="text-brand">{isOpen ? "–" : "+"}</span>
                            </button>
                        </h4>
                        <AnimatePresence initial={false}>
                            {isOpen && (
                                <motion.div
                                    id={`worked-${i}`}
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.4, ease: EASE_IN_OUT }}
                                    className="overflow-hidden"
                                >
                                    <p className="px-5 pb-5 text-[16px] leading-6 text-ink lg:px-8 lg:pb-7 lg:text-[18px] lg:leading-7">{item.text}</p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                );
            })}
        </div>
    );
}

function WebsiteIndex() {
    const [tab, setTab] = useState(pageGroups[0].id);
    // Desktop: the title + text block floats at the screen's vertical centre while the page list
    // scrolls past, staying within this block (CSS sticky, offset by half its own height).
    const introRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const el = introRef.current;
        if (!el) return;
        const set = () => el.style.setProperty("--intro-h", `${el.offsetHeight}px`);
        set();
        const ro = new ResizeObserver(set);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);
    const [all, setAll] = useState(false);
    const group = pageGroups.find((g) => g.id === tab) ?? pageGroups[0];
    const pages = all ? group.pages : group.pages.slice(0, SHOWN);

    return (
        <div className="flex flex-col gap-[30px] lg:gap-10">
            <div className="flex flex-col justify-between gap-[30px] lg:flex-row lg:gap-10">
                <div ref={introRef} className="flex flex-col gap-[10px] lg:sticky lg:top-[calc(50svh-var(--intro-h,0px)/2)] lg:w-[537px] lg:shrink lg:self-start">
                    <h3 data-reveal="" className="text-[32px] font-medium leading-9 tracking-[-0.04em] lg:text-[40px] lg:leading-10">Website index</h3>
                    <p data-reveal="" className="text-[18px] leading-7 text-off/80 lg:text-[20px] lg:leading-8">
                        A closer look at the public pages developed for HACA, including its main website, school sections, course pages,
                        success stories and SEO landing pages.
                    </p>
                </div>

                <div className="flex flex-col gap-6 lg:w-[743px] lg:shrink-0 lg:gap-10">
                    <div data-reveal="" role="tablist" aria-label="Page groups" className="flex gap-8">
                        {pageGroups.map((g) => (
                            <button
                                key={g.id}
                                type="button"
                                role="tab"
                                aria-selected={tab === g.id}
                                onClick={() => { setTab(g.id); setAll(false); }}
                                className={`flex items-start gap-1.5 whitespace-nowrap transition-opacity duration-200 ${tab === g.id ? "" : "opacity-50 hover:opacity-80"}`}
                            >
                                <span className="text-[20px] font-medium leading-7 tracking-[-0.01em] text-white lg:text-[24px] lg:leading-8">{g.label}</span>
                                <span className="text-[14px] leading-5 text-brand">{g.pages.length}</span>
                            </button>
                        ))}
                    </div>

                    <ul data-reveal="" role="tabpanel" className="flex flex-wrap gap-x-5 gap-y-1 lg:gap-x-8 lg:gap-y-2">
                        {pages.map((p) => (
                            <li key={p.path}>
                                <a
                                    href={p.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[28px] font-medium leading-9 tracking-[-0.02em] text-white/50 transition-colors duration-150 ease-out hover:text-brand lg:text-[48px] lg:leading-[60px]"
                                >
                                    {p.label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="flex justify-center">
                <button
                    type="button"
                    onClick={() => setAll((v) => !v)}
                    aria-expanded={all}
                    className="w-full border border-[#4a4a4a] bg-ink px-6 py-[14px] text-[16px] font-medium leading-6 text-off transition-colors duration-200 ease-out hover:border-brand hover:bg-brand hover:text-ink sm:w-auto"
                >
                    {all ? "Show fewer pages" : "Explore all pages"}
                </button>
            </div>
        </div>
    );
}

export default function FeaturedProject() {
    return (
        <section id="featured" className="bg-ink text-white">
            <div className="mx-auto flex max-w-[1440px] flex-col gap-[60px] px-5 py-[30px] lg:px-[60px] lg:pb-5 lg:pt-10">
                <div className="flex flex-col gap-[30px] lg:gap-10">
                    <div className="flex justify-center">
                        <Chip>Featured work</Chip>
                    </div>

                    <div className="flex flex-col gap-[30px] lg:flex-row lg:gap-10">
                        {/* On phones the image sits between the title and the details */}
                        <div className="contents lg:flex lg:flex-1 lg:flex-col lg:gap-10">
                            <h2 data-reveal="" className="order-1 text-[40px] font-medium leading-[42px] tracking-[-0.04em] lg:text-[64px] lg:leading-[64px]">
                                Built the digital
                                <br />
                                platform for HACA
                            </h2>

                            <div className="order-3 flex flex-col gap-6 lg:gap-8">
                                <p data-reveal="" className="text-[16px] leading-6 text-brand lg:text-[18px] lg:leading-7">February 2026 – January 2027</p>
                                <p data-reveal="" className="text-[18px] leading-7 text-off/80 lg:text-[20px] lg:leading-8">
                                    I developed and maintained HACA&apos;s public website and internal platforms. The project includes a multi-page
                                    marketing website, an admin CMS for content management and an HR portal for recruitment.
                                </p>
                                <dl data-reveal="" className="flex flex-col gap-4 sm:flex-row sm:gap-12">
                                    <div className="flex flex-col gap-1">
                                        <dt className="text-[18px] font-medium leading-[26px]">Leads synced</dt>
                                        <dd className="text-[16px] leading-6 text-brand">Google Sheets, every 1 min</dd>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <dt className="text-[18px] font-medium leading-[26px]">JSON-LD on 35+ pages</dt>
                                        <dd className="text-[16px] leading-6 text-brand">Sitemap, robots, metadata</dd>
                                    </div>
                                </dl>
                                <ul data-reveal="" className="flex flex-wrap gap-2">
                                    {TECH.map((t) => <li key={t}><Tag>{t}</Tag></li>)}
                                </ul>
                                <div data-reveal="" className="flex flex-col gap-3 sm:flex-row">
                                    <SquareButton href="/projects/haca" external={false}>Read the case study</SquareButton>
                                    <SquareButton href={SITE} variant="outline">Visit live website</SquareButton>
                                </div>
                            </div>
                        </div>

                        <div data-reveal="wipe" className="relative order-2 aspect-[350/260] overflow-hidden bg-panel w-full lg:aspect-auto lg:h-[568px] lg:w-[537px] lg:shrink-0">
                            <ShimmerImage src="/design/haca.webp" alt="HACA logo on a blue background" fill sizes="(min-width: 1024px) 537px, 100vw" className="object-cover duration-500" />
                        </div>
                    </div>
                </div>

                <div className="flex flex-col items-center gap-[30px] lg:gap-10">
                    <h3 data-reveal="" className="text-[32px] font-medium leading-9 tracking-[-0.04em] lg:text-[40px] lg:leading-10">What I worked on</h3>
                    <div data-reveal="" className="flex w-full justify-center"><Accordion /></div>
                </div>

                <WebsiteIndex />
            </div>
        </section>
    );
}
