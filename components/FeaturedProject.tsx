"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, useSpring, type MotionValue } from "framer-motion";
import { haca, stats, pillars } from "@/lib/haca";
import { BRAND, ease, LiveDot, ArrowRight, ArrowUpRight, BrowserMock, Toast } from "@/components/haca/shared";
import PageExplorer from "@/components/haca/PageExplorer";
import { MaskWords, ScrambleText, Odometer, LightSweep, Spotlight, Magnetic, useMedia } from "@/components/haca/fx/effects";

const line = "1px solid rgba(255,255,255,0.07)";

function PillarCard({ i, progress, fan, children }: { i: number; progress: MotionValue<number>; fan: boolean; children: React.ReactNode }) {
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
    const pillarsRef = useRef<HTMLDivElement>(null);
    const fan = useMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");

    const { scrollYProgress: pillarsP } = useScroll({ target: pillarsRef, offset: ["start end", "center 65%"] });
    const fanP = useSpring(pillarsP, { stiffness: 90, damping: 22 });

    return (
        <section
            id="featured"
            className="relative w-full overflow-hidden"
            // Solid background: this section slides up over the pinned About section.
            style={{ background: "var(--color-charcoal)", paddingTop: "clamp(3rem, 7vw, 8rem)", paddingBottom: "clamp(3rem, 7vw, 8rem)" }}
        >

            <div className="section-content relative" style={{ zIndex: 2 }}>
                {/* Header */}
                <div
                    className="flex flex-col sm:flex-row sm:items-end justify-between gap-6"
                    style={{ borderBottom: line, paddingBottom: "clamp(1rem, 2.5vw, 2.5rem)", marginBottom: "clamp(2rem, 4vw, 4rem)" }}
                >
                    <div>
                        <div className="flex items-center gap-4 mb-4">
                            <motion.div
                                className="h-[1px] w-10 bg-gray-cool origin-left"
                                initial={{ scaleX: 0 }}
                                whileInView={{ scaleX: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.8, ease }}
                            />
                            <span className="text-gray-cool font-mono text-xs tracking-widest uppercase">Featured Case Study</span>
                        </div>
                        <h2 className="font-display font-black text-ivory leading-none" style={{ fontSize: "clamp(2.2rem, 4.5vw, 4.5rem)" }}>
                            <MaskWords text="MAIN" />
                            <br />
                            <MaskWords text="PROJECT" delay={0.12} className="text-gray-cool opacity-50" />
                        </h2>
                    </div>
                    <Magnetic strength={0.35} className="self-start sm:self-auto">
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
                            className="font-mono text-xs tracking-widest uppercase mb-4"
                            style={{ color: BRAND }}
                            initial={{ opacity: 0, x: -12 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, ease }}
                        >
                            {haca.fullName}
                        </motion.p>
                        <h3 className="font-display font-bold text-ivory leading-[1.05] mb-5" style={{ fontSize: "clamp(1.8rem, 3.2vw, 3rem)" }}>
                            <MaskWords text={haca.tagline} stagger={0.06} />
                        </h3>
                        <motion.p
                            className="text-gray-lighter leading-relaxed mb-8"
                            style={{ maxWidth: "52ch" }}
                            initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
                            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, ease, delay: 0.3 }}
                        >
                            {haca.summary}
                        </motion.p>

                        <dl className="grid grid-cols-3 gap-4 mb-9 py-5" style={{ borderTop: line, borderBottom: line }}>
                            {[
                                ["Role", "Full-Stack Dev"],
                                ["Timeline", "Feb 2026 – Now"],
                                ["Stack", "Next.js · MERN"],
                            ].map(([k, v], i) => (
                                <div key={k}>
                                    <dt className="font-mono text-[10px] tracking-widest uppercase text-ivory/35 mb-1.5">{k}</dt>
                                    <dd className="text-sm text-ivory font-medium">
                                        <ScrambleText text={v} delay={0.3 + i * 0.12} />
                                    </dd>
                                </div>
                            ))}
                        </dl>

                        <div className="flex flex-wrap gap-3">
                            <Magnetic strength={0.25}>
                                <Link
                                    href="/projects/haca"
                                    className="group inline-flex items-center gap-3 rounded-full bg-ivory text-charcoal font-semibold text-sm px-7 py-3.5 hover:bg-white transition-colors"
                                    style={{ boxShadow: `0 10px 40px -12px ${BRAND}AA` }}
                                >
                                    Read the case study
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
                                    Visit live site
                                    <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                                </a>
                            </Magnetic>
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div
                    className="relative grid grid-cols-2 lg:grid-cols-4 mt-20 sm:mt-24 rounded-3xl overflow-hidden"
                    style={{ border: line, gap: "1px", background: "rgba(255,255,255,0.07)" }}
                >
                    <LightSweep />
                    {stats.map((s, i) => (
                        <motion.div
                            key={s.label}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.5 }}
                            transition={{ duration: 0.6, ease, delay: i * 0.08 }}
                            className="flex flex-col justify-between gap-6 p-6 sm:p-8"
                            style={{ background: "rgba(26,26,29,0.88)" }}
                        >
                            <span className="font-mono text-[10px] tracking-widest uppercase text-ivory/35">0{i + 1}</span>
                            <div>
                                <div className="font-display font-black text-ivory leading-none mb-2" style={{ fontSize: "clamp(2.4rem, 4.5vw, 4rem)" }}>
                                    <Odometer value={s.value} suffix={s.suffix} />
                                </div>
                                <div className="text-sm text-gray-lighter">{s.label}</div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Three parts: fan out of a stack */}
                <div ref={pillarsRef} className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                    {pillars.map((pl, i) => (
                        <PillarCard key={pl.title} i={i} progress={fanP} fan={fan}>
                            <Spotlight
                                className="cursor-target h-full rounded-3xl"
                                style={{ background: "rgba(26,26,29,0.8)", border: line, backdropFilter: "blur(10px)" }}
                            >
                                <div className="p-7 sm:p-8">
                                    <span className="font-mono text-[10px] tracking-widest uppercase text-ivory/40">{pl.kicker}</span>
                                    <h4 className="font-display font-bold text-ivory text-xl sm:text-2xl mt-6 mb-3">{pl.title}</h4>
                                    <p className="text-sm text-gray-lighter leading-relaxed">{pl.text}</p>
                                </div>
                            </Spotlight>
                        </PillarCard>
                    ))}
                </div>

                {/* Every page of the site, by group */}
                <PageExplorer />
            </div>
        </section>
    );
}
