"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import ParticleText from "./ParticleText";


export default function Hero() {
    const heroRef = useRef<HTMLElement | null>(null);

    return (
        <section
            ref={heroRef}
            id="home"
            className="relative min-h-screen flex flex-col lg:flex-row overflow-hidden select-none"
            style={{ background: "#F5F5F0" }}
        >
            {/* Name & Designation — shifted up on mobile */}
            <div className="section-content flex-1 flex flex-col justify-start lg:justify-center pr-4 z-10">
                {/* Mobile-only spacer — pushes text down on mobile, invisible on desktop */}
                <div className="lg:hidden" style={{ height: "72px" }} />
                <motion.span
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                    className="font-mono text-[10px] sm:text-xs tracking-[0.28em] text-gray-400 uppercase mb-5 block"
                >
                    MERN Stack Developer
                </motion.span>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 0.1 }}
                >
                    <ParticleText
                        lines={["MUHAMMED", "RINSHAD"]}
                        heroRef={heroRef}
                    />
                </motion.div>
            </div>

            {/* Mobile photo — static image, no hover effect, hidden on desktop */}
            <div
                className="lg:hidden absolute inset-0 pointer-events-none"
                style={{ zIndex: 1 }}
            >
                <Image
                    src="/me%20cartoon%203.webp"
                    alt=""
                    fill
                    className="object-contain object-bottom"
                    priority
                />
            </div>

            {/* Desktop spacer — photo lives in fixed layer in page.tsx */}
            <div className="hidden lg:flex flex-1" />

        </section>
    );
}
