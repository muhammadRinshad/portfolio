"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, useSpring, type MotionValue } from "framer-motion";
import { haca } from "@/lib/haca";
import { BRAND, ease, LiveDot, ArrowRight, ArrowUpRight, BrowserMock, Toast } from "@/components/haca/shared";
import PageExplorer from "@/components/haca/PageExplorer";
import { MaskWords, Spotlight, Magnetic, useMedia } from "@/components/haca/fx/effects";

const line = "1px solid rgba(255,255,255,0.07)";

const DATES = "February 2026 – January 2027";
const SUMMARY =
    "I developed and maintained HACA's public website and internal platforms. The project includes a multi-page marketing website, an admin CMS for content management and an HR portal for recruitment.";
const STACK = ["Next.js", "React", "Node.js", "MongoDB", "TypeScript"];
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

function Kicker({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex items-center gap-4 mb-4">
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

/** One "What I worked on" card. On wider screens the three fan out of a stack as they scroll in. */
function WorkCard({ i, progress, fan, children }: { i: number; progress: MotionValue<number>; fan: boolean; children: React.ReactNode }) {
    const off = 1 - i;
    const x = useTransform(progress, [0, 1], fan ? [`${off * 104}%`, "0%"] : ["0%", "0%"]);
    const rotate = useTransform(progress, [0, 1], fan ? [-off * 6, 0] : [0, 0]);
    const y = useTransform(progress, [0, 1], fan ? [Math.abs(off) * 30 + 40, 0] : [0, 0]);
    return (
        <motion.div style={{ x, rotate, y, zIndex: off === 0 ? 3 : 2 }} className="h-full">
            {children}
        </motion.div>
    );
}

export default function FeaturedProject() {
    const cardsRef = useRef<HTMLDivElement>(null);
    const fan = useMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
    const { scrollYProgress } = useScroll({ target: cardsRef, offset: ["start end", "center 65%"] });
    const fanP = useSpring(scrollYProgress, { stiffness: 90, damping: 22 });

    return (
        <section
            id="featured"
            className="relative w-full overflow-hidden scroll-mt-0"
            style={{ background: "var(--color-charcoal)", paddingTop: "clamp(3rem, 7vw, 8rem)", paddingBottom: "clamp(3rem, 7vw, 8rem)" }}
        >
            <div className="section-content relative" style={{ zIndex: 2 }}>
                {/* Header */}
                <div
                    className="flex flex-col sm:flex-row sm:items-end justify-between gap-6"
                    style={{ borderBottom: line, paddingBottom: "clamp(1rem, 2.5vw, 2.5rem)", marginBottom: "clamp(2rem, 4vw, 4rem)" }}
                >
                    <div>
                        <Kicker>Featured work</Kicker>
                        <h2 className="font-display font-black text-ivory leading-none uppercase" style={{ fontSize: "clamp(2.2rem, 4.5vw, 4.5rem)" }}>
                            <MaskWords text="Built the Digital" />
                            <br />
                            <MaskWords text="Platform for HACA" delay={0.12} className="text-gray-cool opacity-50" />
                        </h2>
                    </div>
                    <Magnetic strength={0.35} className="self-start sm:self-auto shrink-0">
                        <a
                            href={haca.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2.5 font-mono text-[10px] tracking-widest uppercase text-emerald-400 bg-emerald-400/10 border border-emerald-400/30 px-5 py-2.5 rounded-full hover:bg-emerald-400/20 transition-colors"
                        >
                            <LiveDot />
                            Live in production
                        </a>
                    </Magnetic>
                </div>

                {/* Visual + intro */}
                <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-10 lg:gap-16 items-center">
                    <div className="relative">
                        <BrowserMock />
                        <div className="absolute -top-5 right-2 sm:-right-4 hidden sm:block">
                            <Toast icon="↻" title="Leads synced" sub="Google Sheets · every 1 min" />
                        </div>
                        <div className="absolute -bottom-6 left-2 sm:-left-5 hidden sm:block">
                            <Toast icon="{ }" title="JSON-LD on 35+ pages" sub="sitemap · robots · metadata" />
                        </div>
                    </div>

                    <div>
                        <motion.p
                            className="font-mono text-xs tracking-widest uppercase mb-5"
                            style={{ color: BRAND }}
                            initial={{ opacity: 0, x: -12 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, ease }}
                        >
                            {DATES}
                        </motion.p>
                        <motion.p
                            className="text-gray-lighter leading-relaxed mb-8"
                            style={{ maxWidth: "52ch", fontSize: "clamp(0.95rem, 1.3vw, 1.1rem)" }}
                            initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
                            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, ease, delay: 0.15 }}
                        >
                            {SUMMARY}
                        </motion.p>

                        {/* Technical implementation */}
                        <div className="py-5 mb-9" style={{ borderTop: line, borderBottom: line }}>
                            <p className="font-mono text-[10px] tracking-widest uppercase text-ivory/35 mb-3">Technical implementation</p>
                            <div className="flex flex-wrap gap-2">
                                {STACK.map((t) => (
                                    <span
                                        key={t}
                                        className="font-mono text-[10px] tracking-wider uppercase text-ivory/70 border px-4 py-1.5 rounded-full"
                                        style={{ borderColor: "rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.03)" }}
                                    >
                                        {t}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <Magnetic strength={0.25}>
                                <Link
                                    href="/projects/haca"
                                    className="group inline-flex items-center gap-3 rounded-full bg-ivory text-charcoal font-semibold text-sm px-7 py-3.5 hover:bg-white transition-colors"
                                    style={{ boxShadow: `0 10px 40px -12px ${BRAND}AA` }}
                                >
                                    Read the Case Study
                                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                                </Link>
                            </Magnetic>
                            <Magnetic strength={0.25}>
                                <a
                                    href={haca.liveUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group inline-flex items-center gap-3 rounded-full text-ivory text-sm px-7 py-3.5 transition-colors hover:bg-white/5 backdrop-blur"
                                    style={{ border: "1px solid rgba(255,255,255,0.18)" }}
                                >
                                    Visit Live Website
                                    <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                                </a>
                            </Magnetic>
                        </div>
                    </div>
                </div>

                {/* What I worked on */}
                <div style={{ marginTop: "clamp(4rem, 8vw, 7rem)" }}>
                    <Kicker>What I worked on</Kicker>
                    <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                        {WORKED_ON.map((w, i) => (
                            <WorkCard key={w.title} i={i} progress={fanP} fan={fan}>
                                <Spotlight
                                    className="cursor-target h-full rounded-3xl"
                                    style={{ background: "rgba(26,26,29,0.8)", border: line, backdropFilter: "blur(10px)" }}
                                >
                                    <div className="p-7 sm:p-8">
                                        <span className="font-mono text-[11px] tracking-widest text-ivory/40">0{i + 1}</span>
                                        <h3 className="font-display font-bold text-ivory text-xl sm:text-2xl mt-6 mb-3">{w.title}</h3>
                                        <p className="text-sm text-gray-lighter leading-relaxed">{w.text}</p>
                                    </div>
                                </Spotlight>
                            </WorkCard>
                        ))}
                    </div>
                </div>

                {/* Website Index */}
                <PageExplorer />
            </div>
        </section>
    );
}
