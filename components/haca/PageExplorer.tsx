"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { pageGroups } from "@/lib/haca";
import { ease, ArrowUpRight } from "@/components/haca/shared";
import { MaskWords } from "@/components/haca/fx/effects";

const hair = "1px solid rgba(245,245,240,0.1)";
const PREVIEW = 12;
const total = pageGroups.reduce((n, g) => n + g.pages.length, 0);

/** Editorial index of the live HACA pages. Every row opens the real page. */
export default function PageExplorer() {
    const [active, setActive] = useState(pageGroups[0].id);
    const [open, setOpen] = useState(false);
    const group = pageGroups.find((g) => g.id === active) ?? pageGroups[0];
    const shown = open ? group.pages : group.pages.slice(0, PREVIEW);
    const rest = group.pages.length - PREVIEW;

    return (
        <div id="haca-pages" className="scroll-mt-24" style={{ marginTop: "clamp(4rem, 8vw, 7rem)" }}>
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-8" style={{ borderBottom: hair }}>
                <div>
                    <div className="flex items-center gap-4 mb-5">
                        <motion.div
                            className="h-[1px] w-10 bg-gray-cool origin-left"
                            initial={{ scaleX: 0 }}
                            whileInView={{ scaleX: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, ease }}
                        />
                        <span className="text-gray-cool font-mono text-xs tracking-widest uppercase">{total} public pages</span>
                    </div>
                    <h4 className="font-display font-black text-ivory leading-[1.02] uppercase" style={{ fontSize: "clamp(2.2rem, 4.2vw, 4rem)" }}>
                        <MaskWords text="Website" />
                        <br />
                        <MaskWords text="Index" delay={0.1} className="text-gray-cool opacity-50" />
                    </h4>
                    <p className="text-gray-lighter mt-5 text-sm sm:text-base" style={{ maxWidth: "52ch" }}>
                        A closer look at the public pages developed for HACA, including its main website, school sections, course pages, success stories and SEO landing pages.
                    </p>
                </div>

                {/* Tabs: plain type, underline on the active one */}
                <div role="tablist" aria-label="Page groups" className="flex gap-8">
                    {pageGroups.map((g) => {
                        const on = g.id === active;
                        return (
                            <button
                                key={g.id}
                                role="tab"
                                aria-selected={on}
                                onClick={() => { setActive(g.id); setOpen(false); }}
                                className={`cursor-target relative pb-2 font-display text-lg sm:text-xl transition-colors ${on ? "text-ivory" : "text-ivory/35 hover:text-ivory/70"}`}
                            >
                                {g.label}
                                <sup className="font-mono text-[10px] ml-1 align-super">{g.pages.length}</sup>
                                {on && (
                                    <motion.span
                                        layoutId="page-tab-line"
                                        className="absolute left-0 right-0 -bottom-px h-[1px] bg-ivory"
                                        transition={{ duration: 0.45, ease }}
                                    />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Rows */}
            <AnimatePresence mode="wait" initial={false}>
                <motion.ul
                    key={group.id}
                    role="tabpanel"
                    className="grid grid-cols-1 md:grid-cols-2 md:gap-x-16"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { duration: 0.35 } }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                >
                    {shown.map((pg, i) => (
                        <li key={pg.path} style={{ borderBottom: hair }}>
                            <a
                                href={pg.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="cursor-target group flex items-baseline gap-5 py-5"
                            >
                                <span className="font-mono text-[11px] text-ivory/25 tabular-nums w-6 shrink-0">
                                    {String(i + 1).padStart(2, "0")}
                                </span>
                                <span className="min-w-0 flex-1 transition-transform duration-500 group-hover:translate-x-2" style={{ transitionTimingFunction: "cubic-bezier(0.22,1,0.36,1)" }}>
                                    <span className="block font-display text-ivory/85 group-hover:text-ivory text-base sm:text-lg truncate transition-colors">
                                        {pg.label}
                                    </span>
                                    <span className="block font-mono text-[11px] text-ivory/30 truncate mt-1">{pg.path}</span>
                                </span>
                                <ArrowUpRight className="w-4 h-4 shrink-0 self-center text-ivory/20 transition-all duration-500 group-hover:text-ivory group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                            </a>
                        </li>
                    ))}
                </motion.ul>
            </AnimatePresence>

            {rest > 0 && (
                <button
                    onClick={() => setOpen((o) => !o)}
                    className="cursor-target group mt-8 inline-flex items-center gap-3 font-mono text-xs tracking-widest uppercase text-ivory/60 hover:text-ivory transition-colors"
                >
                    <span className="h-[1px] w-8 bg-current transition-all duration-500 group-hover:w-12" />
                    {open ? "Show less" : "Explore All Pages →"}
                </button>
            )}
        </div>
    );
}
