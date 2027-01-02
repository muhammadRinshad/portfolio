"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const LINKS = [
    { label: "About", n: "01", href: "#about" },
    { label: "Skills", n: "02", href: "#techstack" },
    { label: "Work", n: "03", href: "#featured" },
    { label: "Experience", n: "04", href: "#experience" },
    { label: "Contact", n: "05", href: "#contact" },
];
const EMAIL = "mailto:muhammadrinshad13@gmail.com";

/** Label that rolls up to a second copy on hover. */
function Roll({ children, second }: { children: string; second: string }) {
    return (
        <span className="relative block h-6 overflow-hidden leading-6">
            <span className="flex flex-col transition-transform duration-300 ease-out group-hover:-translate-y-7">
                <span>{children}</span>
                <span className={`mt-1 ${second}`}>{children}</span>
            </span>
        </span>
    );
}

/** Nav: a dark floating bar at the top of the hero. It scrolls away with the page. */
export default function Nav() {
    const [open, setOpen] = useState(false);

    const go = (href: string) => (e: React.MouseEvent) => {
        e.preventDefault();
        setOpen(false);
        // let the menu close first, then scroll
        setTimeout(() => document.querySelector(href)?.scrollIntoView({ behavior: "smooth" }), open ? 200 : 0);
    };

    return (
        <>
            {/* Web */}
            <nav
                data-dots-clear=""
                aria-label="Main"
                className="absolute left-1/2 top-[34px] z-30 hidden -translate-x-1/2 items-center gap-7 rounded-xl bg-ink py-1 pl-7 pr-2 lg:flex"
            >
                {LINKS.map((l) => (
                    <a key={l.href} href={l.href} onClick={go(l.href)} className="group flex items-start gap-1 text-[16px] font-medium text-off">
                        <Roll second="text-brand">{l.label}</Roll>
                        <span className="text-[12px] font-normal leading-4 text-off/64 transition-colors duration-300 group-hover:text-brand">{l.n}</span>
                    </a>
                ))}
                <a
                    href={EMAIL}
                    className="group rounded-lg bg-brand px-7 py-3 text-[18px] font-medium text-ink transition-[border-radius,background-color,color] duration-[350ms] ease-out hover:rounded-[28px] hover:bg-ink hover:text-brand"
                >
                    <Roll second="">Email me</Roll>
                </a>
            </nav>

            {/* Mobile */}
            <div data-dots-clear="" className="absolute inset-x-5 top-5 z-30 lg:hidden">
                <div className="overflow-hidden rounded-xl bg-ink px-1">
                    <div className="flex h-14 items-center justify-between">
                        <a href={EMAIL} className="rounded-lg bg-brand px-5 py-3 text-[16px] font-medium leading-6 text-ink">
                            Email me
                        </a>
                        <button
                            type="button"
                            aria-label={open ? "Close menu" : "Open menu"}
                            aria-expanded={open}
                            aria-controls="mobile-menu"
                            onClick={() => setOpen((v) => !v)}
                            className="grid size-12 place-items-center"
                        >
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                {open
                                    ? <path d="M5 5L19 19M19 5L5 19" stroke="#F5F5F0" strokeWidth="2" />
                                    : <path d="M2 8H22M2 16H22" stroke="#F5F5F0" strokeWidth="2" />}
                            </svg>
                        </button>
                    </div>
                    <AnimatePresence initial={false}>
                        {open && (
                            <motion.ul
                                id="mobile-menu"
                                initial={{ height: 0 }}
                                animate={{ height: "auto" }}
                                exit={{ height: 0 }}
                                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                                className="overflow-hidden px-4"
                            >
                                {LINKS.map((l) => (
                                    <li key={l.href} className="border-t border-white/14">
                                        <a href={l.href} onClick={go(l.href)} className="flex h-[60px] items-center justify-between text-[32px] font-medium leading-10 text-off">
                                            {l.label}
                                            <span className="text-[16px] font-normal leading-6 text-off/64">{l.n}</span>
                                        </a>
                                    </li>
                                ))}
                            </motion.ul>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </>
    );
}
