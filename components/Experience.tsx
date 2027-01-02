import { Chip, TwoTone } from "./site/ui";

const JOBS = [
    {
        role: "MERN Stack Trainee",
        place: "HACA, Calicut",
        dates: "June 2025 – January 2026",
        text: "Practical training in full-stack development, with projects involving social media, music streaming and e-commerce functionality.",
        months: 8,
        latest: false,
    },
    {
        role: "Full-Stack Developer",
        place: "HACA, Calicut",
        dates: "February 2026 – January 2027",
        text: "Developing and maintaining the academy's public website and internal platforms: landing pages, admin CMS, HR portal, lead management and data synchronisation, website metadata and structured data.",
        months: 12,
        latest: true,
    },
];

const TOTAL = JOBS.reduce((n, j) => n + j.months, 0);

export default function Experience() {
    return (
        <section id="experience" className="relative bg-white text-ink">
            <div className="mx-auto flex max-w-[1440px] flex-col gap-[30px] px-5 py-[30px] lg:gap-10 lg:px-[60px] lg:py-5">
                <div className="flex flex-col items-start gap-5">
                    <Chip tone="light">Experience</Chip>
                    <TwoTone first="What I've learned" second="and worked with" className="text-[40px] leading-[42px] lg:text-[64px] lg:leading-[64px]" />
                </div>

                {/* On web, each bar's width shows how long the job lasted; the bars touch */}
                <ol className="flex flex-col gap-[30px] lg:flex-row lg:gap-0">
                    {JOBS.map((j, i) => (
                        <li
                            key={j.role}
                            className="flex flex-col gap-6 lg:gap-8 lg:[width:var(--w)]"
                            style={{ "--w": `${(j.months / TOTAL) * 100}%` } as React.CSSProperties}
                        >
                            {/* bars draw in from the left, one after another like a timeline; then the text */}
                            <div
                                data-reveal="bar"
                                data-reveal-delay={String(250 + i * 750)}
                                className={`group relative flex h-[72px] items-center overflow-hidden px-6 lg:h-[120px] lg:px-8 ${j.latest ? "bg-brand" : "hatch bg-off [--hatch-alpha:0.3]"}`}>
                                {!j.latest && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute inset-y-0 left-0 w-2 bg-brand transition-[width] duration-[600ms] ease-out group-hover:w-full"
                                    />
                                )}
                                <span className="relative text-[16px] font-medium leading-6 tracking-[-0.01em] lg:text-[20px] lg:leading-7">{j.dates}</span>
                            </div>
                            <div data-reveal="" data-reveal-delay={String(250 + i * 750 + 550)} className="flex flex-col gap-3">
                                <h3 className="text-[28px] font-medium leading-[34px] tracking-[-0.04em] lg:text-[40px] lg:leading-[48px]">{j.role}</h3>
                                <p className="text-[16px] font-medium leading-[1.4] lg:text-[18px]">{j.place}</p>
                                <p className={`text-[16px] leading-[26px] text-body-light lg:text-[18px] lg:leading-7 ${j.latest ? "lg:max-w-[640px]" : "lg:max-w-[448px]"}`}>
                                    {j.text}
                                </p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
