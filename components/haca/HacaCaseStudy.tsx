"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import {
    motion, useScroll, useTransform, useReducedMotion, useSpring, useInView,
    type MotionValue, type Variants,
} from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
    haca, stats, goals, pillars, deepDives, cmsContentTypes, hrFlow, pipeline, stack,
    schools, highlights, campaignPages, localSeoPages, type DeepDiveId,
} from "@/lib/haca";
import { BRAND, ease, LiveDot, ArrowRight, ArrowUpRight, BrowserMock, Toast } from "@/components/haca/shared";
import SmoothScroll from "@/components/haca/fx/SmoothScroll";
import { setAuroraTheme, type AuroraTheme } from "@/components/haca/fx/store";
import {
    Grain, MaskWords, RiseLetters, ScrambleText, Odometer, LightSweep, Spotlight, Magnetic, Marquee, useMedia,
} from "@/components/haca/fx/effects";

gsap.registerPlugin(ScrollTrigger);

const line = "1px solid rgba(255,255,255,0.07)";
const BARS = 64; // top bar height
const DESKTOP_FX = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

const chapters: { id: string; theme: AuroraTheme }[] = [
    { id: "goals", theme: "mix" },
    { id: "solution", theme: "mix" },
    { id: "deep-dives", theme: "violet" },
    { id: "stack", theme: "mix" },
    { id: "results", theme: "deep" },
];

/* ───────────────────────── Building blocks ───────────────────────── */

function Kicker({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex items-center gap-4 mb-5">
            <motion.div
                className="h-[1px] w-10 bg-gray-cool origin-left"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease }}
            />
            <span className="text-gray-cool font-mono text-xs tracking-widest uppercase">{children}</span>
        </div>
    );
}

function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 32, filter: "blur(6px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease, delay }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

function SectionTitle({ kicker, a, b, intro }: { kicker: string; a: string; b: string; intro?: string }) {
    return (
        <div className="mb-12 sm:mb-16">
            <Kicker>{kicker}</Kicker>
            <h2 className="font-display font-black text-ivory leading-none" style={{ fontSize: "clamp(2.2rem, 5vw, 4.8rem)" }}>
                <MaskWords text={a} />
                <br />
                <MaskWords text={b} delay={0.12} className="text-gray-cool opacity-50" />
            </h2>
            {intro && (
                <Reveal delay={0.2}>
                    <p className="text-gray-lighter leading-relaxed text-base sm:text-lg mt-6" style={{ maxWidth: "64ch" }}>
                        {intro}
                    </p>
                </Reveal>
            )}
        </div>
    );
}

function Chapter({ id, children }: { id: string; children: React.ReactNode }) {
    return (
        <section id={id} className="relative scroll-mt-32 pb-24 sm:pb-36">
            <div className="section-content">{children}</div>
        </section>
    );
}

/* ───────────────────────── Chrome: progress, top bar, chapter bar ───────────────────────── */

const chapterLabels: Record<string, string> = {
    goals: "Goals", solution: "Solution", "deep-dives": "Deep dives", stack: "Stack", results: "Results",
};
const barEase = [0.25, 0.46, 0.45, 0.94] as const;

/** Hide on scroll down, show on scroll up (same feel as the homepage nav). */
function useAutoHide() {
    const [hidden, setHidden] = useState(false);
    useEffect(() => {
        let last = window.scrollY;
        const onScroll = () => {
            const y = window.scrollY;
            if (y <= 80) setHidden(false);
            else if (y < last - 3) setHidden(false);
            else if (y > last + 8) setHidden(true);
            last = y;
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);
    return hidden;
}

/** Name of the chapter currently on screen, for the progress chip. */
function useCurrentChapter() {
    const [label, setLabel] = useState("Overview");
    useEffect(() => {
        const onScroll = () => {
            const y = window.innerHeight * 0.4;
            let current = "Overview";
            for (const c of chapters) {
                const el = document.getElementById(c.id);
                if (el && el.getBoundingClientRect().top <= y) current = chapterLabels[c.id];
            }
            setLabel(current);
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);
    return label;
}

function ReadingProgress({ barHidden }: { barHidden: boolean }) {
    const { scrollYProgress } = useScroll();
    const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
    const headX = useTransform(p, (v) => `${v * 100}vw`);
    const pct = useTransform(p, (v) => `${Math.round(v * 100)}`.padStart(2, "0"));
    const chapter = useCurrentChapter();
    return (
        <>
            {/* Track + gradient fill + soft glow underneath */}
            <div aria-hidden="true" className="fixed top-0 inset-x-0 h-[3px] z-[70] pointer-events-none" style={{ background: "rgba(255,255,255,0.05)" }}>
                <motion.div
                    className="absolute inset-0 origin-left"
                    style={{ scaleX: p, background: `linear-gradient(90deg, ${BRAND}00 0%, ${BRAND} 35%, #60A5FA 75%, #A5F3FC 100%)` }}
                />
                <motion.div
                    className="absolute inset-x-0 top-0 h-[10px] origin-left blur-md opacity-60"
                    style={{ scaleX: p, background: `linear-gradient(90deg, transparent, ${BRAND} 60%, #A5F3FC)` }}
                />
                {/* Glowing head */}
                <motion.span
                    className="absolute top-1/2 -translate-y-1/2 -ml-1 w-2 h-2 rounded-full"
                    style={{ x: headX, background: "#E0F2FE", boxShadow: `0 0 10px 3px #A5F3FC, 0 0 26px 8px ${BRAND}99` }}
                />
            </div>

            {/* Chip: current chapter + percent, shown while the top bar is tucked away */}
            <motion.div
                aria-hidden="true"
                className="fixed top-4 right-4 sm:right-6 z-[70] pointer-events-none flex items-center gap-2.5 rounded-full pl-3 pr-3.5 py-1.5 backdrop-blur-xl font-mono text-[10px] tracking-widest uppercase"
                style={{ background: "rgba(26,26,29,0.7)", border: "1px solid rgba(255,255,255,0.1)" }}
                initial={false}
                animate={{ opacity: barHidden ? 1 : 0, y: barHidden ? 0 : -10 }}
                transition={{ duration: 0.35, ease: barEase }}
            >
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#A5F3FC", boxShadow: "0 0 8px #A5F3FC" }} />
                <span className="text-ivory/80">{chapter}</span>
                <span className="text-ivory/25">/</span>
                <span className="text-ivory tabular-nums"><motion.span>{pct}</motion.span>%</span>
            </motion.div>
        </>
    );
}

function TopBar({ hidden }: { hidden: boolean }) {
    return (
        <motion.header
            className="fixed top-0 inset-x-0 z-[60] backdrop-blur-xl"
            style={{ background: "rgba(26,26,29,0.6)", borderBottom: line }}
            initial={false}
            animate={{ y: hidden ? "-100%" : 0 }}
            transition={{ duration: 0.35, ease: barEase }}
        >
            <div className="section-content flex items-center justify-between h-16">
                <Link href="/" className="group inline-flex items-center gap-2.5 text-sm text-ivory/70 hover:text-ivory transition-colors">
                    <ArrowRight className="w-4 h-4 rotate-180 transition-transform group-hover:-translate-x-1" />
                    Back to portfolio
                </Link>
                <Magnetic strength={0.35}>
                    <a
                        href={haca.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2.5 font-mono text-[10px] tracking-widest uppercase text-emerald-400 bg-emerald-400/10 border border-emerald-400/30 px-4 py-2 rounded-full hover:bg-emerald-400/20 transition-colors"
                    >
                        <LiveDot />
                        Live site
                    </a>
                </Magnetic>
            </div>
        </motion.header>
    );
}

function Chrome() {
    const hidden = useAutoHide();
    return (
        <>
            <ReadingProgress barHidden={hidden} />
            <TopBar hidden={hidden} />
        </>
    );
}

/** Switches the background theme as each chapter scrolls into view (renders nothing). */
function ChapterThemes() {
    useEffect(() => {
        const els = chapters.map((c) => document.getElementById(c.id)).filter(Boolean) as HTMLElement[];
        let last: string | null | undefined;
        const onScroll = () => {
            const y = window.innerHeight * 0.4;
            let current: string | null = null;
            for (const el of els) if (el.getBoundingClientRect().top <= y) current = el.id;
            if (current === last) return;
            last = current;
            setAuroraTheme(chapters.find((c) => c.id === current)?.theme ?? "blue");
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);
    return null;
}

/* ───────────────────────── Hero + pinned mockup + stats ───────────────────────── */

function Hero() {
    const ref = useRef<HTMLDivElement>(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
    const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, 140]);
    const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);
    const spacing = useTransform(scrollYProgress, [0, 1], reduce ? ["-0.04em", "-0.04em"] : ["-0.04em", "0.16em"]);

    return (
        <section ref={ref} className="relative pt-32 sm:pt-40 pb-10">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.35]"
                style={{
                    backgroundImage:
                        "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
                    backgroundSize: "64px 64px",
                    maskImage: "radial-gradient(ellipse at 50% 30%, black 20%, transparent 70%)",
                    WebkitMaskImage: "radial-gradient(ellipse at 50% 30%, black 20%, transparent 70%)",
                }}
            />
            <div className="section-content relative">
                <Kicker>Case Study · Main Project</Kicker>

                <motion.h1
                    aria-label="HACA"
                    style={{ y, opacity, letterSpacing: spacing, fontSize: "clamp(5.5rem, 22vw, 20rem)" }}
                    className="font-display font-black leading-[0.82] select-none whitespace-nowrap"
                >
                    {"HACA".split("").map((ch, i) => (
                        <span key={i} aria-hidden="true" className="inline-block overflow-hidden align-bottom" style={{ paddingBottom: "0.04em" }}>
                            <motion.span
                                className="inline-block"
                                initial={reduce ? false : { y: "105%", rotate: 8 }}
                                animate={{ y: 0, rotate: 0 }}
                                transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.15 + i * 0.09 }}
                                style={{
                                    background: "linear-gradient(180deg, #F5F5F0 30%, rgba(245,245,240,0.3) 100%)",
                                    WebkitBackgroundClip: "text",
                                    backgroundClip: "text",
                                    color: "transparent",
                                }}
                            >
                                {ch}
                            </motion.span>
                        </span>
                    ))}
                </motion.h1>

                <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-10 lg:gap-20 mt-10 sm:mt-14 items-end">
                    <div>
                        <motion.p
                            className="font-mono text-xs tracking-widest uppercase mb-4"
                            style={{ color: BRAND }}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5, duration: 0.6 }}
                        >
                            {haca.fullName}
                        </motion.p>
                        <p className="font-display font-semibold text-ivory leading-tight mb-6" style={{ fontSize: "clamp(1.5rem, 3vw, 2.6rem)" }}>
                            <MaskWords text={haca.tagline} immediate delay={0.55} stagger={0.06} />
                        </p>
                        <p className="text-gray-lighter leading-relaxed text-base sm:text-lg" style={{ maxWidth: "60ch" }}>
                            <MaskWords text={haca.summary} immediate delay={0.75} stagger={0.012} />
                        </p>
                    </div>

                    <dl className="grid grid-cols-2 gap-x-6 gap-y-6">
                        {[
                            ["Role", haca.role],
                            ["Timeline", haca.timeline],
                            ["Client", "Ed-tech academy"],
                            ["Status", "Live · maintained"],
                        ].map(([k, v], i) => (
                            <motion.div
                                key={k}
                                className="pt-4"
                                style={{ borderTop: line }}
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.7, ease, delay: 0.9 + i * 0.08 }}
                            >
                                <dt className="font-mono text-[10px] tracking-widest uppercase text-ivory/35 mb-2">{k}</dt>
                                <dd className="text-sm sm:text-base text-ivory font-medium">
                                    <ScrambleText text={v} delay={1 + i * 0.1} />
                                </dd>
                            </motion.div>
                        ))}
                    </dl>
                </div>
            </div>
        </section>
    );
}

function ShowcaseMock() {
    const toasts = [
        { cls: "top-[12%] -left-3 lg:-left-12", icon: "✓", title: "Blog post published", sub: "Admin CMS · alt text checked" },
        { cls: "top-[40%] -right-3 lg:-right-14", icon: "↻", title: "Leads synced", sub: "Sheets → All Leads · Week tab" },
        { cls: "-bottom-6 left-[18%]", icon: "🔒", title: "Resume link signed", sub: "Cloudinary · expires soon" },
    ];

    return (
        <section className="relative pb-24 sm:pb-32">
            <div className="section-content">
                <div className="relative mx-auto" style={{ maxWidth: "min(1200px, calc((100vh - 150px) * 1.55))" }}>
                    <BrowserMock />
                    {toasts.map((t) => (
                        <div key={t.title} className={`absolute hidden md:block ${t.cls}`}>
                            <Toast icon={t.icon} title={t.title} sub={t.sub} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

function Stats() {
    return (
        <section className="relative pb-16 sm:pb-24">
            <div className="section-content">
                <div
                    className="relative grid grid-cols-2 lg:grid-cols-4 overflow-hidden"
                    style={{ borderTop: line, borderBottom: line, gap: "1px", background: "rgba(255,255,255,0.07)" }}
                >
                    <LightSweep />
                    {stats.map((s, i) => (
                        <Reveal key={s.label} delay={i * 0.08} className="bg-charcoal/90">
                            <div className="py-10 sm:py-14 px-4 sm:px-6">
                                <div className="font-display font-black text-ivory leading-none mb-3" style={{ fontSize: "clamp(2.8rem, 6vw, 5.5rem)" }}>
                                    <Odometer value={s.value} suffix={s.suffix} />
                                </div>
                                <div className="font-mono text-[11px] tracking-widest uppercase text-gray-cool">{s.label}</div>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}

/* ───────────────────────── 01 Goals: cards fan out of a stack ───────────────────────── */

function GoalCard({ i, progress, fan, children }: { i: number; progress: MotionValue<number>; fan: boolean; children: React.ReactNode }) {
    const off = 1.5 - i;
    const x = useTransform(progress, [0, 1], fan ? [`${off * 104}%`, "0%"] : ["0%", "0%"]);
    const rotate = useTransform(progress, [0, 1], fan ? [-off * 7, 0] : [0, 0]);
    const y = useTransform(progress, [0, 1], fan ? [Math.abs(off) * 24 + 40, 0] : [0, 0]);
    return (
        <motion.div style={{ x, rotate, y, zIndex: 4 - Math.round(Math.abs(off)) }} className="h-full">
            {children}
        </motion.div>
    );
}

function Goals() {
    const gridRef = useRef<HTMLDivElement>(null);
    const fan = useMedia(DESKTOP_FX);
    const { scrollYProgress } = useScroll({ target: gridRef, offset: ["start end", "center 60%"] });
    const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 22 });

    return (
        <Chapter id="goals">
            <SectionTitle
                kicker="01 · Goals"
                a="WHAT IT"
                b="HAD TO DO"
                intro="HACA runs three schools under one brand. The platform had to bring in students through search, turn their visits into leads, and let the team run it day to day."
            />
            <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {goals.map((g, i) => (
                    <GoalCard key={g.title} i={i} progress={progress} fan={fan}>
                        <Reveal delay={fan ? 0 : i * 0.08} className="h-full">
                            <Spotlight className="h-full rounded-3xl" style={{ border: line, background: "rgba(26,26,29,0.75)", backdropFilter: "blur(8px)" }}>
                                <div className="p-6 sm:p-7">
                                    <span className="font-mono text-[10px] tracking-widest" style={{ color: BRAND }}>
                                        0{i + 1}
                                    </span>
                                    <h3 className="font-display font-bold text-ivory text-xl mt-6 mb-3">{g.title}</h3>
                                    <p className="text-sm text-gray-lighter leading-relaxed">{g.text}</p>
                                </div>
                            </Spotlight>
                        </Reveal>
                    </GoalCard>
                ))}
            </div>
        </Chapter>
    );
}

/* ───────────────────────── 02 Solution: diagram draws itself ───────────────────────── */

const layer: Variants = {
    hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease } },
};
const group: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };

function Node({ title, sub, accent = false }: { title: string; sub: string; accent?: boolean }) {
    return (
        <motion.div
            variants={layer}
            className="rounded-2xl px-4 py-4 sm:px-5 text-center"
            style={{
                background: accent ? `${BRAND}1F` : "rgba(255,255,255,0.035)",
                border: `1px solid ${accent ? `${BRAND}66` : "rgba(255,255,255,0.09)"}`,
            }}
        >
            <div className="font-display font-semibold text-ivory text-sm sm:text-base">{title}</div>
            <div className="font-mono text-[10px] tracking-wide text-ivory/45 mt-1">{sub}</div>
        </motion.div>
    );
}

function Connector() {
    return (
        <div className="flex justify-center py-2" aria-hidden="true">
            <motion.div
                className="relative w-px h-8 overflow-hidden origin-top"
                style={{ background: "rgba(255,255,255,0.14)" }}
                variants={{ hidden: { scaleY: 0 }, show: { scaleY: 1, transition: { duration: 0.5, ease } } }}
            >
                <motion.span
                    className="absolute left-0 w-px h-3"
                    style={{ background: BRAND, boxShadow: `0 0 8px ${BRAND}` }}
                    animate={{ top: ["-30%", "110%"] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
                />
            </motion.div>
        </div>
    );
}

function Architecture() {
    return (
        <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.35 }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.22 } } }}
            className="rounded-3xl p-5 sm:p-8"
            style={{ border: line, background: "rgba(26,26,29,0.6)", backdropFilter: "blur(10px)" }}
            role="img"
            aria-label="Architecture: visitors use the Next.js website, the team uses the admin CMS and HR portal; all three talk to an Express 5 API backed by MongoDB, which integrates with Cloudinary, LeadSquared and Google Sheets."
        >
            <motion.div variants={layer} className="grid grid-cols-2 gap-3 mb-1">
                <div className="font-mono text-[10px] tracking-widest uppercase text-ivory/35 text-center">Visitors</div>
                <div className="font-mono text-[10px] tracking-widest uppercase text-ivory/35 text-center">Academy team</div>
            </motion.div>
            <motion.div variants={group} className="grid grid-cols-2 gap-3">
                <Node title="Marketing site" sub="Next.js 16 · 73+ pages" accent />
                <motion.div variants={group} className="grid grid-cols-2 gap-3">
                    <Node title="Admin CMS" sub="content" />
                    <Node title="HR portal" sub="hiring" />
                </motion.div>
            </motion.div>
            <Connector />
            <Node title="REST API" sub="Node.js · Express 5 · JWT · Helmet · rate limiter" />
            <Connector />
            <motion.div variants={group} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Node title="MongoDB" sub="Mongoose" accent />
                <Node title="Cloudinary" sub="media · private files" />
                <Node title="LeadSquared" sub="CRM" />
                <Node title="Google Sheets" sub="lead sync" />
            </motion.div>
        </motion.div>
    );
}

function Solution() {
    return (
        <Chapter id="solution">
            <SectionTitle kicker="02 · Solution" a="THREE PRODUCTS," b="ONE PLATFORM" />
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-12 lg:gap-20 items-start">
                <div className="space-y-8">
                    {pillars.map((pl, i) => (
                        <Reveal key={pl.title} delay={i * 0.12}>
                            <div className="flex gap-6">
                                <span className="font-mono text-xs text-ivory/30 pt-1.5">0{i + 1}</span>
                                <div>
                                    <h3 className="font-display font-bold text-ivory text-xl sm:text-2xl mb-2">{pl.title}</h3>
                                    <p className="text-gray-lighter leading-relaxed">{pl.text}</p>
                                </div>
                            </div>
                        </Reveal>
                    ))}
                </div>
                <Architecture />
            </div>
        </Chapter>
    );
}

/* ───────────────────────── 03 Deep dives: pinned horizontal scroll ───────────────────────── */

const stagger = (s = 0.08, d = 0.15): Variants => ({ hidden: {}, show: { transition: { staggerChildren: s, delayChildren: d } } });
const rise: Variants = {
    hidden: { opacity: 0, y: 22 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};

function Points({ items }: { items: string[] }) {
    return (
        <motion.ul variants={stagger(0.07, 0.25)} className="space-y-3">
            {items.map((pt) => (
                <motion.li key={pt} variants={rise} className="flex gap-3.5 text-sm xl:text-[15px] text-ivory/75 leading-relaxed">
                    <span className="mt-[9px] w-1.5 h-1.5 rounded-full shrink-0" style={{ background: BRAND }} />
                    {pt}
                </motion.li>
            ))}
        </motion.ul>
    );
}

function Chips({ label, links }: { label: string; links: { label: string; href: string }[] }) {
    return (
        <motion.div variants={stagger(0.03, 0)} className="py-3" style={{ borderTop: line }}>
            <div className="font-mono text-[10px] tracking-widest uppercase text-gray-cool mb-2.5">{label}</div>
            <div className="flex flex-wrap gap-1.5">
                {links.map((pg) => (
                    <motion.a
                        key={pg.href}
                        variants={{ hidden: { opacity: 0, scale: 0.85 }, show: { opacity: 1, scale: 1, transition: { duration: 0.35, ease } } }}
                        href={pg.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1 text-[12px] text-ivory/70 hover:text-ivory px-3 py-1 rounded-full transition-colors hover:bg-white/5"
                        style={{ border: "1px solid rgba(255,255,255,0.09)" }}
                    >
                        {pg.label}
                        <ArrowUpRight className="w-3 h-3 opacity-30 group-hover:opacity-100 transition-opacity" />
                    </motion.a>
                ))}
            </div>
        </motion.div>
    );
}

function WebsiteVisual() {
    return (
        <motion.div variants={stagger(0.12, 0.2)}>
            <div className="grid grid-cols-3 gap-3 mb-4">
                {schools.map((s) => (
                    <motion.a
                        key={s.name}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        variants={{
                            hidden: { clipPath: "inset(100% 0% 0% 0% round 24px)" },
                            show: { clipPath: "inset(0% 0% 0% 0% round 24px)", transition: { duration: 1, ease: [0.76, 0, 0.24, 1] } },
                        }}
                        className="group relative block rounded-3xl overflow-hidden aspect-square"
                        style={{ border: line }}
                    >
                        {s.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={s.image}
                                alt={`${s.name} banner`}
                                className="absolute inset-0 w-full h-full object-cover scale-110 group-hover:scale-100 transition-transform duration-[1200ms]"
                            />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/0 to-transparent" />
                        <span className="absolute bottom-3 left-3 hidden sm:flex items-center gap-2 text-sm font-semibold text-ivory">
                            <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                            {s.name}
                        </span>
                    </motion.a>
                ))}
            </div>
            <Chips label="Campaigns" links={campaignPages} />
            <Chips label="Local SEO" links={localSeoPages} />
        </motion.div>
    );
}

function CmsVisual() {
    return (
        <motion.div variants={rise} className="rounded-3xl overflow-hidden" style={{ border: line, background: "rgba(26,26,29,0.7)", backdropFilter: "blur(10px)" }}>
            <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: line }}>
                <span className="font-mono text-[10px] tracking-widest uppercase text-ivory/40">/admin · manages</span>
                <span className="font-mono text-[10px] text-ivory/30">{cmsContentTypes.length} content types</span>
            </div>
            <motion.div variants={stagger(0.05, 0.3)} className="grid grid-cols-2 sm:grid-cols-3 gap-px" style={{ background: "rgba(255,255,255,0.05)" }}>
                {cmsContentTypes.map((t) => (
                    <motion.div
                        key={t}
                        variants={{ hidden: { opacity: 0, scale: 0.9 }, show: { opacity: 1, scale: 1, transition: { duration: 0.4, ease } } }}
                        className="flex items-center gap-2.5 px-4 py-3.5 text-[13px] text-ivory/80 bg-charcoal"
                    >
                        <span className="w-1.5 h-1.5 rounded-sm shrink-0" style={{ background: BRAND }} />
                        {t}
                    </motion.div>
                ))}
                <motion.div
                    variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.4 } } }}
                    className="flex items-center px-4 py-3.5 text-[13px] font-semibold bg-charcoal"
                    style={{ color: BRAND }}
                >
                    All in one dashboard
                </motion.div>
            </motion.div>
        </motion.div>
    );
}

/** Vertical steps that light up one after another. */
function StepList({ steps, flowing = false }: { steps: { step: string; text: string }[]; flowing?: boolean }) {
    const reduce = useReducedMotion();
    return (
        <motion.ol variants={stagger(0.28, 0.3)} className="relative space-y-5">
            <motion.span
                aria-hidden="true"
                className="absolute left-[27px] top-7 bottom-7 w-px origin-top overflow-hidden"
                style={{ background: "rgba(255,255,255,0.12)" }}
                variants={{ hidden: { scaleY: 0 }, show: { scaleY: 1, transition: { duration: 1.2, ease, delay: 0.3 } } }}
            >
                {flowing && !reduce && (
                    <motion.span
                        className="absolute left-0 w-px h-10"
                        style={{ background: `linear-gradient(180deg, transparent, ${BRAND}, transparent)` }}
                        animate={{ top: ["-15%", "105%"] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
                    />
                )}
            </motion.span>
            {steps.map((st, i) => (
                <motion.li key={st.step} variants={rise} className="relative flex items-center gap-5">
                    <motion.span
                        className="relative z-10 flex items-center justify-center w-14 h-14 rounded-full shrink-0 font-display font-black text-base bg-charcoal"
                        variants={{
                            hidden: { borderColor: "rgba(255,255,255,0.12)", color: "rgba(245,245,240,0.3)", boxShadow: "0 0 0px 0px rgba(59,130,246,0)" },
                            show: { borderColor: `${BRAND}AA`, color: BRAND, boxShadow: `0 0 32px -6px ${BRAND}`, transition: { duration: 0.5 } },
                        }}
                        style={{ border: "1px solid" }}
                    >
                        0{i + 1}
                    </motion.span>
                    <div>
                        <div className="font-display font-bold text-ivory text-base sm:text-lg">{st.step}</div>
                        <div className="text-sm text-gray-lighter">{st.text}</div>
                    </div>
                </motion.li>
            ))}
        </motion.ol>
    );
}

function Visual({ id }: { id: DeepDiveId }) {
    if (id === "website") return <WebsiteVisual />;
    if (id === "cms") return <CmsVisual />;
    if (id === "hr") return <StepList steps={hrFlow} />;
    return <StepList steps={pipeline} flowing />;
}

function Panel({ d, i, pinned, reached }: { d: (typeof deepDives)[number]; i: number; pinned: boolean; reached: number }) {
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { once: true, amount: 0.25 });
    const show = pinned ? reached >= i : inView;

    return (
        <div
            ref={ref}
            className={pinned ? "shrink-0 h-full flex items-center" : "py-12 sm:py-16"}
            style={pinned ? { width: "100vw" } : { borderTop: line }}
        >
            <motion.div
                initial="hidden"
                animate={show ? "show" : "hidden"}
                variants={stagger(0.1, 0)}
                className={`w-full grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-8 lg:gap-14 xl:gap-20 items-center ${pinned ? "section-content" : ""}`}
            >
                <div>
                    <motion.div variants={rise} className="flex items-baseline gap-4 mb-3">
                        <span className="font-display font-black leading-none" style={{ fontSize: "clamp(2.4rem, 4.5vw, 4.5rem)", color: `${BRAND}` }}>
                            0{i + 1}
                        </span>
                        <span className="font-mono text-[10px] tracking-widest uppercase text-ivory/35">{d.tag}</span>
                    </motion.div>
                    <h3 className="font-display font-bold text-ivory mb-3" style={{ fontSize: "clamp(1.6rem, 2.8vw, 2.6rem)" }}>
                        <motion.span variants={rise} className="inline-block">
                            {d.title}
                        </motion.span>
                    </h3>
                    <motion.p variants={rise} className="text-gray-lighter leading-relaxed mb-6">
                        {d.lead}
                    </motion.p>
                    <Points items={d.points} />
                </div>
                <Visual id={d.id} />
            </motion.div>
        </div>
    );
}

function DeepDives() {
    const pinRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const barRef = useRef<HTMLDivElement>(null);
    const pinned = useMedia(`${DESKTOP_FX} and (min-height: 680px)`);
    const [reached, setReached] = useState(-1);
    const [current, setCurrent] = useState(0);
    const n = deepDives.length;

    useLayoutEffect(() => {
        if (!pinned) return;
        const ctx = gsap.context(() => {
            const track = trackRef.current!;
            const dist = () => track.scrollWidth - window.innerWidth;
            gsap.to(track, {
                x: () => -dist(),
                ease: "none",
                scrollTrigger: {
                    trigger: pinRef.current,
                    start: `top ${BARS}px`,
                    end: () => `+=${dist()}`,
                    pin: true,
                    scrub: 0.7,
                    snap: { snapTo: 1 / (n - 1), duration: { min: 0.25, max: 0.7 }, delay: 0.12, ease: "power2.inOut" },
                    invalidateOnRefresh: true,
                    onUpdate: (self) => {
                        const idx = Math.round(self.progress * (n - 1));
                        setCurrent(idx);
                        setReached((r) => Math.max(r, idx));
                        if (barRef.current) barRef.current.style.transform = `scaleX(${self.progress})`;
                    },
                },
            });
            ScrollTrigger.create({
                trigger: pinRef.current,
                start: "top 70%",
                once: true,
                onEnter: () => setReached((r) => Math.max(r, 0)),
            });
        });
        const t = setTimeout(() => ScrollTrigger.refresh(), 300);
        return () => {
            clearTimeout(t);
            ctx.revert();
        };
    }, [pinned, n]);

    return (
        <section id="deep-dives" className="relative scroll-mt-32 pb-24 sm:pb-36">
            <div className="section-content">
                <SectionTitle kicker="03 · Deep dives" a="HOW IT" b="WORKS" />
            </div>

            {pinned ? (
                <div ref={pinRef} className="relative overflow-hidden" style={{ height: `calc(100vh - ${BARS}px)` }}>
                    {/* Progress */}
                    <div className="absolute top-5 inset-x-0 z-10">
                        <div className="section-content flex items-center gap-5">
                            <div className="flex gap-4 font-mono text-[11px] tracking-widest">
                                {deepDives.map((d, i) => (
                                    <span key={d.id} className="transition-colors duration-300" style={{ color: i === current ? BRAND : "rgba(245,245,240,0.25)" }}>
                                        0{i + 1}
                                    </span>
                                ))}
                            </div>
                            <div className="flex-1 h-px bg-white/10 relative overflow-hidden">
                                <div ref={barRef} className="absolute inset-0 origin-left" style={{ background: BRAND, transform: "scaleX(0)" }} />
                            </div>
                            <span className="font-mono text-[11px] tracking-widest uppercase text-ivory/40">{deepDives[current].title}</span>
                        </div>
                    </div>
                    <div ref={trackRef} className="flex h-full will-change-transform">
                        {deepDives.map((d, i) => (
                            <Panel key={d.id} d={d} i={i} pinned reached={reached} />
                        ))}
                    </div>
                </div>
            ) : (
                <div className="section-content">
                    {deepDives.map((d, i) => (
                        <Panel key={d.id} d={d} i={i} pinned={false} reached={reached} />
                    ))}
                </div>
            )}
        </section>
    );
}

/* ───────────────────────── 04 Stack ───────────────────────── */

function Pill({ text, outline = false }: { text: string; outline?: boolean }) {
    return (
        <span
            className="mx-2 inline-flex items-center gap-3 rounded-full px-6 py-3 font-display font-bold whitespace-nowrap"
            style={{
                fontSize: "clamp(1.1rem, 2.2vw, 1.8rem)",
                color: outline ? "transparent" : "#F5F5F0",
                WebkitTextStroke: outline ? "1px rgba(245,245,240,0.45)" : undefined,
                border: "1px solid rgba(255,255,255,0.08)",
                background: "rgba(255,255,255,0.025)",
            }}
        >
            <span className="w-2 h-2 rounded-full" style={{ background: BRAND }} />
            {text}
        </span>
    );
}

function Stack() {
    const half = Math.ceil(stack.length / 2);
    const rowA = stack.slice(0, half).flatMap((g) => g.items);
    const rowB = stack.slice(half).flatMap((g) => g.items);
    return (
        <section id="stack" className="relative scroll-mt-32 pb-24 sm:pb-36">
            <div className="section-content">
                <SectionTitle kicker="04 · Stack" a="BUILT" b="WITH" />
            </div>
            <div className="space-y-4 mb-14 sm:mb-20">
                <Marquee speed={-2.2}>
                    {rowA.map((t) => (
                        <Pill key={t} text={t} />
                    ))}
                </Marquee>
                <Marquee speed={2.2}>
                    {rowB.map((t) => (
                        <Pill key={t} text={t} outline />
                    ))}
                </Marquee>
            </div>
            <div className="section-content">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {stack.map((g, i) => (
                        <Reveal key={g.group} delay={(i % 3) * 0.08} className="h-full">
                            <Spotlight className="h-full rounded-3xl" style={{ border: line, background: "rgba(26,26,29,0.6)", backdropFilter: "blur(8px)" }}>
                                <div className="p-6 sm:p-7">
                                    <div className="font-mono text-[10px] tracking-widest uppercase mb-5" style={{ color: BRAND }}>
                                        {g.group}
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {g.items.map((it) => (
                                            <span
                                                key={it}
                                                className="text-[13px] text-ivory/80 px-3.5 py-1.5 rounded-full"
                                                style={{ border: "1px solid rgba(255,255,255,0.09)", background: "rgba(255,255,255,0.03)" }}
                                            >
                                                {it}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </Spotlight>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}

/* ───────────────────────── 05 Results ───────────────────────── */

function Results() {
    return (
        <section id="results" className="relative scroll-mt-32 pb-28 sm:pb-40">
            <div className="section-content relative">
                <SectionTitle kicker="05 · Results" a="THE" b="RESULT" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-24 sm:mb-32">
                    {highlights.map((h, i) => (
                        <Reveal key={h} delay={i * 0.1} className="h-full">
                            <Spotlight className="h-full rounded-3xl" style={{ border: line, background: "rgba(26,26,29,0.55)", backdropFilter: "blur(8px)" }}>
                                <div className="p-7 sm:p-8">
                                    <span className="font-mono text-[10px] tracking-widest text-ivory/35">0{i + 1}</span>
                                    <p className="text-ivory/85 leading-relaxed mt-6 text-[15px] sm:text-base">{h}</p>
                                </div>
                            </Spotlight>
                        </Reveal>
                    ))}
                </div>

                <div className="text-center">
                    <Reveal>
                        <p className="font-mono text-xs tracking-widest uppercase text-gray-cool mb-6">See it in production</p>
                    </Reveal>
                    <a
                        href={haca.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex flex-wrap items-center justify-center gap-4 font-display font-black text-ivory hover:text-white transition-colors"
                        style={{ fontSize: "clamp(1.8rem, 6vw, 5rem)", letterSpacing: "-0.02em" }}
                    >
                        <RiseLetters text="harisandcoacademy.com" />
                        <Magnetic strength={0.45}>
                            <motion.span
                                className="inline-flex items-center justify-center rounded-full transition-transform duration-500 group-hover:rotate-45"
                                style={{ width: "clamp(2.5rem, 5vw, 4.5rem)", height: "clamp(2.5rem, 5vw, 4.5rem)", background: BRAND, boxShadow: `0 0 60px -10px ${BRAND}` }}
                                initial={{ scale: 0 }}
                                whileInView={{ scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.7 }}
                            >
                                <ArrowUpRight className="w-1/2 h-1/2 text-white" />
                            </motion.span>
                        </Magnetic>
                    </a>
                    <div className="mt-12">
                        <Link href="/" className="inline-flex items-center gap-2.5 text-sm text-ivory/60 hover:text-ivory transition-colors">
                            <ArrowRight className="w-4 h-4 rotate-180" />
                            Back to portfolio
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}

/* ───────────────────────── Page ───────────────────────── */

export default function HacaCaseStudy() {
    useEffect(() => {
        setAuroraTheme("blue");
        const onLoad = () => ScrollTrigger.refresh();
        window.addEventListener("load", onLoad);
        return () => window.removeEventListener("load", onLoad);
    }, []);

    return (
        // overflow-x-clip (not hidden) so the sticky chapter bar keeps working
        <main className="relative min-h-screen bg-charcoal text-ivory overflow-x-clip">
            <SmoothScroll />
            <Grain fixed opacity={0.06} />
            <Chrome />

            <div className="relative" style={{ zIndex: 2 }}>
                <Hero />
                <ShowcaseMock />
                <Stats />
                <ChapterThemes />
                <div className="h-20 sm:h-28" />
                <Goals />
                <Solution />
                <DeepDives />
                <Stack />
                <Results />
            </div>
        </main>
    );
}
