import { Chip, TwoTone } from "./site/ui";

const COURSES = [
    { date: "2026 – Present", name: "Master of Computer Applications (MCA)", place: "Sacred Heart College, Thevara, Kochi" },
    { date: "2025 – 2026", name: "MERN Stack Development", place: "HACA" },
    { date: "2022 – 2025", name: "Bachelor of Computer Applications (BCA)", place: "Nasra College of Arts and Science" },
];

const T = "duration-[400ms] ease-out";

export default function Education() {
    return (
        <section id="education" className="relative bg-white text-ink">
            <div className="mx-auto flex max-w-[1440px] flex-col gap-[30px] px-5 py-[30px] lg:gap-10 lg:px-[60px] lg:pb-10 lg:pt-[60px]">
                <div className="flex flex-col items-center gap-5 text-center">
                    <Chip tone="light">Education</Chip>
                    <TwoTone
                        first="Academic background"
                        second="and technical training"
                        className="text-[36px] leading-[38px] lg:text-[64px] lg:leading-[64px]"
                    />
                </div>

                <ul>
                    {COURSES.map((c) => (
                        <li
                            key={c.name}
                            data-reveal="left"
                            className={`group relative overflow-hidden transition-colors ${T} hover:bg-off`}
                        >
                            {/* On hover: diagonal lines fade in and a green line runs across the top */}
                            <span aria-hidden="true" className={`hatch absolute inset-0 opacity-0 transition-opacity [--hatch-alpha:0.12] ${T} group-hover:opacity-100`} />
                            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-ink/14" />
                            <span aria-hidden="true" className={`absolute left-0 top-0 h-1 w-0 bg-brand transition-[width] ${T} group-hover:w-full`} />

                            <div className={`relative flex flex-col gap-2 pb-7 pt-6 transition-transform lg:grid lg:min-h-[148px] lg:grid-cols-[320px_1fr] lg:gap-x-[108px] lg:gap-y-0 lg:pb-8 lg:pt-[34px] ${T} group-hover:translate-x-4 lg:group-hover:translate-x-6`}>
                                <p className={`text-[16px] font-medium leading-6 tracking-[-0.02em] text-mute transition-colors lg:pt-2 lg:text-[24px] lg:leading-8 ${T} group-hover:text-brand-deep`}>
                                    {c.date}
                                </p>
                                <div className="flex flex-col gap-2 lg:gap-[6px]">
                                    <h3 className="text-[28px] font-medium leading-8 tracking-[-0.04em] lg:text-[40px] lg:leading-[48px]">{c.name}</h3>
                                    <p className="text-[16px] leading-6 text-body-light lg:text-[18px] lg:leading-7">{c.place}</p>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
