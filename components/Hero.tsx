"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import OrbitName from "./site/OrbitName";
import Nav from "./site/Nav";
import HeroDots from "./site/HeroDots";
import PortraitReveal from "./site/PortraitReveal";

/** A small off-white tag with a thin border, as used around the hero. */
function HeroTag({ children, className = "", ...rest }: React.HTMLAttributes<HTMLSpanElement>) {
    return (
        <span
            {...rest}
            className={`inline-flex items-center gap-[10px] border border-[#1a1a1d]/28 bg-off px-[14px] py-[8px] text-[16px] leading-[22px] text-[#1a1a1d] whitespace-nowrap ${className}`}
        >
            {children}
        </span>
    );
}

export default function Hero() {
    const heroRef = useRef<HTMLElement | null>(null);

    return (
        <section
            ref={heroRef}
            id="home"
            className="relative h-[max(100svh,580px)] overflow-hidden bg-off select-none lg:h-[max(100svh,600px)]"
        >
            <div className="relative mx-auto h-full max-w-[1440px]">
                {/* Dots: one colour, they grow and fade, with gaps around the text and tags.
                    Drawn to the hero's size, so they follow its height. */}
                <HeroDots />
                <Nav />

                {/* Portrait: centred, sitting on the bottom edge. Its height follows the screen:
                    on phones it fills the space under the name and tags (never wider than the
                    design's 108% of the screen); on web it keeps the design's share of the hero. */}
                <div data-dots-clear="head" className="absolute bottom-0 left-1/2 aspect-[650/672] h-[min(calc(max(100svh,580px)-310px),111vw)] -translate-x-1/2 lg:h-[min(81%,56vw)]">
                    <PortraitReveal>
                    <Image
                        src="/design/portrait.webp"
                        alt="Black and white illustration of Muhammed Rinshad"
                        fill
                        sizes="(min-width: 1024px) 56vw, 108vw"
                        className="object-cover object-bottom"
                        priority
                    />
                    </PortraitReveal>
                </div>

                {/* Name */}
                <div data-dots-clear="" className="absolute left-5 top-[104px] lg:left-[58px] lg:top-[25.4%]">
                    <span
                        data-hero-label=""
                        className="block font-semimono text-[20px] uppercase leading-[1.2] tracking-[0.28em] text-[#787878]"
                    >
                        Hi, I&apos;m
                    </span>
                    <div className="mt-3 lg:mt-5">
                        <OrbitName
                            lines={["Muhammed", "Rinshad"]}
                            color="#101010"
                            h1ClassName="font-grotesk font-medium text-ink tracking-[-0.04em] leading-[0.9] text-[57px] lg:text-[78px]"
                        />
                    </div>
                    {/* Mobile tags sit under the name */}
                    <div className="mt-5 flex gap-3 lg:hidden">
                        <HeroTag data-hero-role="">MERN Stack Developer</HeroTag>
                        <HeroTag>
                            <OpenDot /> Open to work
                        </HeroTag>
                    </div>
                </div>

                {/* Web tags */}
                <div data-dots-clear="" className="absolute right-[11%] top-[19.1%] hidden lg:block">
                    <HeroTag>
                        <OpenDot /> Open to work
                    </HeroTag>
                </div>
                <div data-dots-clear="" className="absolute bottom-[56px] right-[60px] hidden lg:block">
                    <HeroTag data-hero-role="">MERN Stack Developer</HeroTag>
                </div>

                {/* Scroll to explore: bottom left on web, centred over the shirt on phones */}
                <a
                    href="#about"
                    data-dots-clear=""
                    className="absolute bottom-6 left-1/2 -translate-x-1/2 lg:bottom-[56px] lg:left-[58px] lg:translate-x-0"
                >
                    <HeroTag>
                        <span aria-hidden="true" className="relative h-[22px] w-[14px] rounded-[7px] border-2 border-[#1a1a1d]">
                            <motion.span
                                className="absolute left-[4px] top-[3px] h-[6px] w-[2px] rounded-[1px] bg-brand"
                                animate={{ y: [0, 5, 0], opacity: [1, 0.3, 1] }}
                                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                            />
                        </span>
                        Scroll to explore
                    </HeroTag>
                </a>
            </div>
        </section>
    );
}

/** The blinking green marker of "Open to work". */
function OpenDot() {
    return (
        <motion.span
            aria-hidden="true"
            className="size-2 shrink-0 bg-brand"
            animate={{ opacity: [1, 0.2, 1] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        />
    );
}
