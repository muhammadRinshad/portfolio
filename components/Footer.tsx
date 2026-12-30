"use client";

import { motion } from "framer-motion";

// EmailJS kept for future use:
// import emailjs from "@emailjs/browser";
// service_id: "service_1j03ky8" | template_id: "template_j5y1phz" | public_key: "IyX1SsUxJw3qUSVyP"

const socials = [
    {
        name: "LinkedIn",
        href: "https://linkedin.com/in/muhammed-rinshad13",
        icon: (
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
            </svg>
        ),
    },
    {
        name: "GitHub",
        href: "https://github.com/muhammadRinshad",
        icon: (
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
            </svg>
        ),
    },
    {
        name: "Instagram",
        href: "https://www.instagram.com/_rinshaaad.___/",
        icon: (
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
            </svg>
        ),
    },
];

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function Footer() {
    return (
        <footer
            id="contact"
            className="bg-charcoal w-full relative overflow-hidden"
            style={{ zIndex: 25, paddingTop: "clamp(6rem, 10vw, 10rem)", paddingBottom: "clamp(4rem, 8vw, 8rem)" }}
        >
            <div className="section-content">

                {/* Heading */}
                <motion.div
                    initial={{ opacity: 0, y: 32 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, ease }}
                    className="mb-16 sm:mb-20"
                >
                    <div className="flex items-center gap-4 mb-4">
                        <div className="h-[1px] w-10 bg-gray-cool" />
                        <span className="font-mono text-[10px] tracking-widest uppercase text-gray-cool">
                            Let&apos;s Connect
                        </span>
                    </div>
                    <h2
                        className="font-display font-black text-ivory leading-none uppercase"
                        style={{ fontSize: "clamp(1.75rem, 5.2vw, 5.4rem)" }}
                    >
                        Have a project or
                        <br />
                        <span className="text-gray-cool opacity-50">opportunity in mind?</span>
                    </h2>
                    <div className="text-gray-lighter leading-relaxed mt-8 space-y-2" style={{ maxWidth: "58ch", fontSize: "clamp(0.95rem, 1.3vw, 1.1rem)" }}>
                        <p>I&apos;m open to development opportunities, collaborations and conversations about interesting projects.</p>
                        <p>Feel free to reach out. I&apos;d be happy to hear from you.</p>
                    </div>
                </motion.div>

                {/* Contact info */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.65, ease, delay: 0.1 }}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-10 pb-20 sm:pb-32"
                    style={{  }}
                >
                    {/* Email */}
                    <div>
                        <p className="font-mono text-xs tracking-widest uppercase text-gray-cool mb-4">
                            Send Me an Email
                        </p>
                        <a
                            href="mailto:muhammadrinshad13@gmail.com"
                            className="cursor-target group inline-flex items-center gap-2 text-ivory font-medium hover:text-gray-cool transition-colors duration-300 break-all"
                            style={{ fontSize: "clamp(0.95rem, 1.3vw, 1.15rem)" }}
                        >
                            muhammadrinshad13@gmail.com
                            <svg className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                        </a>
                    </div>

                    {/* Phone */}
                    <div>
                        <p className="font-mono text-xs tracking-widest uppercase text-gray-cool mb-4">
                            Call Me at
                        </p>
                        <a
                            href="tel:+916282805682"
                            className="cursor-target text-ivory font-medium hover:text-gray-cool transition-colors duration-300"
                            style={{ fontSize: "clamp(0.95rem, 1.3vw, 1.15rem)" }}
                        >
                            +91 62828 05682
                        </a>
                    </div>

                    {/* Location + socials */}
                    <div>
                        <p className="font-mono text-xs tracking-widest uppercase text-gray-cool mb-4">
                            Location
                        </p>
                        <p className="text-ivory font-medium mb-8" style={{ fontSize: "clamp(0.95rem, 1.3vw, 1.15rem)" }}>
                            Kerala, India
                        </p>
                        <div className="flex items-center gap-4">
                            {socials.map((s) => (
                                <a
                                    key={s.name}
                                    href={s.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={s.name}
                                    className="cursor-target w-11 h-11 rounded-full border border-ivory/15 flex items-center justify-center text-ivory/60 hover:text-ivory hover:border-ivory/50 transition-all duration-300"
                                >
                                    {s.icon}
                                </a>
                            ))}
                        </div>
                    </div>
                </motion.div>

                {/* Bottom bar */}
                <div className="py-6">
                    <p className="font-mono text-[10px] tracking-widest uppercase text-gray-cool/50">
                        © {new Date().getFullYear()} Muhammed Rinshad. All rights reserved.
                    </p>
                </div>

            </div>
        </footer>
    );
}
