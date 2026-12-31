"use client";

import Image from "next/image";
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
        <section id="highlights" className="relative w-full pt-[clamp(4rem,9vw,9rem)] pb-[clamp(4rem,9vw,9rem)] lg:pb-6">
            {/*
              Desktop: a faint, blurred copy of the hero photo, pinned to the same spot (fixed)
              and clipped to this section, so the section slides past a still, floating photo.
            */}
            <div aria-hidden="true" className="hidden lg:block pointer-events-none absolute inset-0" style={{ clipPath: "inset(0)" }}>
                <div className="fixed top-0 right-0 h-screen" style={{ width: "50%" }}>
                    <motion.div
                        className="relative w-full h-full"
                        animate={{ y: [0, -14, 0] }}
                        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                    >
                        <Image
                            src="/me%20cartoon%203.webp"
                            alt=""
                            fill
                            sizes="50vw"
                            className="object-contain"
                            style={{ objectPosition: "bottom", filter: "blur(10px)", opacity: 0.22 }}
                        />
                    </motion.div>
                </div>
            </div>
            <div className="section-content relative z-[1]">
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

                <div className="grid grid-cols-2 sm:grid-cols-3" style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}>
                    {highlights.map((h, i) => (
                        <motion.div
                            key={h.label}
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.4 }}
                            transition={{ duration: 0.6, ease, delay: i * 0.1 }}
                            className={`py-8 sm:py-10 border-ivory/10 text-center ${i === 1 ? "border-l" : ""} ${i === 2 ? "col-span-2 sm:col-span-1 sm:border-l" : ""} ${i > 0 ? "sm:pl-10" : ""} ${i < 2 ? "sm:pr-10" : ""}`}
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
