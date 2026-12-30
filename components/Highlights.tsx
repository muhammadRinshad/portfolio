"use client";

import { motion } from "framer-motion";
import { Odometer } from "@/components/haca/fx/effects";

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

const highlights = [
    { value: 73, suffix: "+", label: "Public pages" },
    { value: 31, suffix: "+", label: "SEO pages" },
    { value: 35, suffix: "+", label: "Pages with JSON-LD" },
];

/** "Project highlights": a snapshot of the work delivered, right after the hero. */
export default function Highlights() {
    return (
        <section id="highlights" className="relative w-full" style={{ padding: "clamp(4rem, 9vw, 9rem) 0" }}>
            <div className="section-content">
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.65, ease }}
                    style={{ marginBottom: "clamp(2.5rem, 5vw, 4.5rem)" }}
                >
                    <div className="flex items-center gap-4 mb-4">
                        <div className="h-[1px] w-10 bg-gray-cool" />
                        <span className="text-gray-cool font-mono text-xs tracking-widest uppercase">Project highlights</span>
                    </div>
                    <h2 className="font-display font-black text-ivory leading-none uppercase" style={{ fontSize: "clamp(2.2rem, 4.5vw, 4.5rem)" }}>
                        A Snapshot of
                        <br />
                        <span className="text-gray-cool opacity-50">the Work Delivered</span>
                    </h2>
                </motion.div>

                <div className="grid grid-cols-1 sm:grid-cols-3" style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}>
                    {highlights.map((h, i) => (
                        <motion.div
                            key={h.label}
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.4 }}
                            transition={{ duration: 0.6, ease, delay: i * 0.1 }}
                            className={`py-8 sm:py-10 border-ivory/10 ${i > 0 ? "sm:pl-10 sm:border-l" : ""} ${i < 2 ? "sm:pr-10" : ""}`}
                            style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}
                        >
                            <span className="font-mono text-[11px] text-ivory/30 tabular-nums">0{i + 1}</span>
                            <div className="font-display font-black text-ivory leading-none mt-6 mb-3" style={{ fontSize: "clamp(3.2rem, 6vw, 5.5rem)" }}>
                                <Odometer value={h.value} suffix={h.suffix} />
                            </div>
                            <p className="font-mono text-xs tracking-widest uppercase text-gray-lighter">{h.label}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
