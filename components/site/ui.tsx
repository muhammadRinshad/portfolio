import type { ReactNode } from "react";

/** Section chip: green square marker + label. Dark or white version. */
export function Chip({ children, tone = "dark", className = "" }: { children: ReactNode; tone?: "dark" | "light"; className?: string }) {
    const t = tone === "dark"
        ? "bg-chip border-white/24 text-white/88"
        : "bg-white border-ink/24 text-ink/88";
    return (
        <span data-reveal="" className={`inline-flex items-center gap-[10px] border px-[14px] py-[8px] text-[16px] leading-[22px] whitespace-nowrap ${t} ${className}`}>
            <span aria-hidden="true" className="size-2 shrink-0 bg-brand" />
            {children}
        </span>
    );
}

/** Small square tag (tech tags on dark). */
export function Tag({ children }: { children: ReactNode }) {
    return (
        <span className="inline-flex items-center border border-white/24 bg-chip px-[14px] py-[8px] text-[16px] leading-[22px] text-white/88 whitespace-nowrap">
            {children}
        </span>
    );
}

type ButtonProps = {
    children: ReactNode;
    href: string;
    variant?: "light" | "outline";
    className?: string;
    external?: boolean;
};

/** Square button: Light (off-white) or Outline (ink). Both turn green on hover. */
export function SquareButton({ children, href, variant = "light", className = "", external }: ButtonProps) {
    const v = variant === "light"
        ? "bg-off border-off text-ink"
        : "bg-ink border-[#4a4a4a] text-off";
    const ext = external ?? /^https?:/.test(href);
    return (
        <a
            href={href}
            {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className={`inline-flex items-center justify-center border px-6 py-[14px] text-[16px] font-medium leading-6 whitespace-nowrap transition-colors duration-200 ease-out hover:bg-brand hover:border-brand hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${v} ${className}`}
        >
            {children}
        </a>
    );
}

/** Two-tone section title: first line strong, second line grey. */
export function TwoTone({ first, second, className = "", strong = "text-ink" }: { first: string; second: string; className?: string; strong?: string }) {
    return (
        <h2 data-reveal="" className={`font-medium tracking-[-0.04em] ${className}`}>
            <span className={`block ${strong}`}>{first}</span>
            <span className="block text-mute">{second}</span>
        </h2>
    );
}

export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
