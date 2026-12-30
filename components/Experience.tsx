"use client";

import { motion } from "framer-motion";

const experiences: { id: number; role: string; company: string; period: string; description: string; points?: string[] }[] = [
    {
        id: 1,
        role: "Full-Stack Developer",
        company: "HACA, Calicut",
        period: "February 2026 – January 2027",
        description: "Developing and maintaining the academy's public website and internal platforms.",
        points: [
            "Website and landing page development.",
            "Admin CMS development.",
            "HR portal development.",
            "Lead management and data synchronisation.",
            "Website metadata and structured data implementation.",
        ],
    },
    {
        id: 2,
        role: "MERN Stack Trainee",
        company: "HACA, Calicut",
        period: "June 2025 – January 2026",
        description: "Practical training in full-stack development, with projects involving social media, music streaming and e-commerce functionality.",
    },
];

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function Experience() {
    return (
        <section
            id="experience"
            className="w-full bg-transparent"
            style={{ padding: "clamp(1rem, 4vw, 6rem) 0" }}
        >
            <div className="section-content">

                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.65, ease }}
                    className="flex items-end justify-between"
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.07)", paddingBottom: "clamp(1rem, 2.5vw, 2.5rem)", marginBottom: "clamp(1rem, 2.5vw, 2.5rem)" }}
                >
                    <div>
                        <div className="flex items-center gap-4 mb-4">
                            <div className="h-[1px] w-10 bg-gray-cool" />
                            <span className="text-gray-cool font-mono text-xs tracking-widest uppercase">
                                Professional Experience
                            </span>
                        </div>
                        <h2
                            className="font-display font-black text-ivory leading-none uppercase"
                            style={{ fontSize: "clamp(2.2rem, 4.5vw, 4.5rem)" }}
                        >
                            What I&apos;ve Learned
                            <br />
                            <span className="text-gray-cool opacity-50">and Worked With</span>
                        </h2>
                    </div>
                </motion.div>

                {/* Entries */}
                <div className="flex flex-col">
                    {experiences.map((item, i) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 28 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.15 }}
                            transition={{ duration: 0.6, ease, delay: i * 0.12 }}
                            className="group grid grid-cols-1 lg:grid-cols-[420px_1fr] lg:gap-20"
                            style={{ padding: "clamp(0.75rem, 2vw, 3rem) 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}
                        >
                            {/* Left — period + type badge (desktop only) */}
                            <div className="hidden lg:flex lg:flex-col gap-4 lg:pt-1">
                                <span className="font-mono text-[11px] tracking-widest text-ivory/40 uppercase whitespace-nowrap">
                                    {item.period}
                                </span>
                            </div>

                            {/* Right — content */}
                            <div>
                                <h3
                                    className="font-display font-bold text-ivory group-hover:text-gray-cool transition-colors duration-300"
                                    style={{ fontSize: "clamp(1.1rem, 1.8vw, 1.4rem)", marginBottom: "0.35rem" }}
                                >
                                    {item.role}
                                </h3>
                                {/* Period shown inline on mobile */}
                                <p className="font-mono text-[10px] tracking-wider text-ivory/30 uppercase lg:hidden" style={{ marginBottom: "0.4rem" }}>
                                    {item.period}
                                </p>
                                <p className="font-mono text-xs tracking-wider text-gray-cool uppercase" style={{ marginBottom: "0.75rem" }}>
                                    {item.company}
                                </p>
                                <div
                                    className="w-8"
                                    style={{ height: "1px", background: "rgba(255,255,255,0.12)", marginBottom: "0.75rem" }}
                                />
                                <p className="text-gray-lighter text-sm leading-relaxed" style={{ marginBottom: "0.75rem", maxWidth: "56ch" }}>
                                    {item.description}
                                </p>

                                {item.points && (
                                    <ul className="flex flex-col gap-2">
                                        {item.points.map((pt) => (
                                            <li key={pt} className="flex gap-3 text-sm text-gray-lighter leading-relaxed">
                                                <span className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-gray-cool" />
                                                {pt}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>

            </div>
        </section>
    );
}
