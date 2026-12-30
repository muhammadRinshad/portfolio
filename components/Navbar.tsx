
"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";

const navItems = [
    { name: "About", href: "#about" },
    { name: "Skills", href: "#techstack" },
    { name: "Work", href: "#featured" },
    { name: "Experience", href: "#experience" },
    { name: "Contact", href: "#contact" },
];

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [visible, setVisible] = useState(true);
    const lastScrollY = useRef(0);
    // Hide on scroll down, show on scroll up
    useEffect(() => {
        const onScroll = () => {
            const current = window.scrollY;
            if (current <= 10) {
                setVisible(true);
            } else if (current < lastScrollY.current - 3) {
                setVisible(true);
            } else if (current > lastScrollY.current + 8) {
                setVisible(false);
                setIsOpen(false);
            }
            lastScrollY.current = current;
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // Prevent body scroll when mobile menu open
    useEffect(() => {
        document.body.style.overflow = isOpen ? "hidden" : "unset";
    }, [isOpen]);

    return (
        <>
            {/* Wrapper — slides up/down as one unit */}
            <motion.div
                // Transparent bar. "difference" blending inverts the off-white text against whatever is
                // behind it: black over the light hero, light over dark sections and the photo.
                // It must sit on this outermost fixed layer to blend with the page underneath.
                className="fixed top-0 inset-x-0 z-[60] mix-blend-difference"
                animate={{ y: visible ? 0 : "-100%" }}
                transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
                <nav className="relative text-ivory">
                    <div
                        className="w-full max-w-[100rem] mx-auto"
                        style={{
                            paddingLeft:  "clamp(1.5rem, 5vw, 7rem)",
                            paddingRight: "clamp(1.5rem, 5vw, 7rem)",
                        }}
                    >
                        <div className="flex justify-end items-center h-20 gap-x-10">

                            {/* Desktop links */}
                            <div className="hidden md:flex gap-x-10">
                                {navItems.map((item) => (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className="cursor-target font-sans text-sm font-medium tracking-widest uppercase hover:opacity-60 transition-opacity relative group"
                                    >
                                        {item.name}
                                        <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-current transition-all group-hover:w-full" />
                                    </Link>
                                ))}
                            </div>

                            {/* Mobile hamburger */}
                            <button
                                onClick={() => setIsOpen(!isOpen)}
                                className="md:hidden hover:opacity-60 focus:outline-none z-[60]"
                            >
                                <span className="sr-only">Toggle menu</span>
                                <div className="flex flex-col gap-1.5 items-end">
                                    <motion.span
                                        animate={isOpen ? { rotate: 45, y: 8 } : { rotate: 0, y: 0 }}
                                        className="w-8 h-0.5 bg-current block origin-center"
                                    />
                                    <motion.span
                                        animate={isOpen ? { opacity: 0 } : { opacity: 1 }}
                                        className="w-6 h-0.5 bg-current block"
                                    />
                                    <motion.span
                                        animate={isOpen ? { rotate: -45, y: -8 } : { rotate: 0, y: 0 }}
                                        className="w-8 h-0.5 bg-current block origin-center"
                                    />
                                </div>
                            </button>
                        </div>
                    </div>
                </nav>
            </motion.div>

            {/* Mobile full-screen menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: "-100%" }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: "-100%" }}
                        transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
                        className="fixed inset-0 z-50 bg-charcoal flex flex-col justify-center items-center md:hidden"
                    >
                        <div className="flex flex-col space-y-8 text-center">
                            {navItems.map((item, index) => (
                                <motion.div
                                    key={item.name}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 * index + 0.3 }}
                                >
                                    <Link
                                        href={item.href}
                                        onClick={() => setIsOpen(false)}
                                        className="font-display font-black text-4xl sm:text-5xl md:text-6xl tracking-tight text-ivory hover:text-gray-cool transition-colors"
                                    >
                                        {item.name}
                                    </Link>
                                </motion.div>
                            ))}
                        </div>

                        <div className="absolute bottom-8 flex flex-wrap justify-center gap-4 px-8">
                            {["Twitter", "LinkedIn", "Instagram"].map((social, i) => (
                                <motion.a
                                    key={social}
                                    href="#"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.5 + i * 0.1 }}
                                    className="text-gray-cool font-mono text-xs uppercase tracking-widest hover:text-ivory"
                                >
                                    {social}
                                </motion.a>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
