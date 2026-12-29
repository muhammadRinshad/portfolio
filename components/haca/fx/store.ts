// Tiny shared state for the case-study effects (no React re-renders needed).
import type Lenis from "lenis";

export type AuroraTheme = "blue" | "mix" | "violet" | "deep";

type RGB = [number, number, number];
const hex = (h: string): RGB => {
    const n = parseInt(h.slice(1), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export const THEMES: Record<AuroraTheme, { a: RGB; b: RGB; intensity: number }> = {
    blue: { a: hex("#1D4ED8"), b: hex("#3B82F6"), intensity: 0.55 },
    mix: { a: hex("#3B82F6"), b: hex("#7C3AED"), intensity: 0.5 },
    violet: { a: hex("#6D28D9"), b: hex("#3B82F6"), intensity: 0.6 },
    deep: { a: hex("#1E40AF"), b: hex("#2563EB"), intensity: 0.95 },
};

export const fx: { theme: AuroraTheme; lenis: Lenis | null } = { theme: "blue", lenis: null };

export function setAuroraTheme(t: AuroraTheme) {
    fx.theme = t;
}

/** Scroll to an element, through Lenis when it is running. */
export function scrollToId(id: string, offset = -120) {
    const el = document.getElementById(id);
    if (!el) return;
    if (fx.lenis) fx.lenis.scrollTo(el, { offset, duration: 1.4 });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: "smooth" });
}
