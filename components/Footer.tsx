import { SquareButton } from "./site/ui";

const SOCIAL = [
    { label: "LinkedIn", href: "https://linkedin.com/in/muhammed-rinshad13" },
    { label: "GitHub", href: "https://github.com/muhammadRinshad" },
    { label: "Instagram", href: "https://www.instagram.com/_rinshaaad.___/" },
];

export default function Footer() {
    return (
        <footer id="contact" className="relative bg-ink text-off">
            <div className="mx-auto flex max-w-[1440px] flex-col gap-12 px-5 py-[30px] lg:gap-20 lg:px-[60px] lg:pb-10 lg:pt-20">
                <div className="flex flex-col gap-[30px] lg:flex-row lg:items-end lg:justify-between">
                    <h2 data-reveal="lines" className="text-[36px] font-medium leading-[38px] tracking-[-0.04em] lg:text-[64px] lg:leading-[64px]">
                        <span className="block">Have a project or</span>
                        <span className="block text-mute">opportunity in mind?</span>
                    </h2>
                    <div data-reveal="" className="flex flex-col gap-3 sm:flex-row">
                        <SquareButton href="mailto:muhammadrinshad13@gmail.com">muhammadrinshad13@gmail.com</SquareButton>
                        <SquareButton href="tel:+916282805682" variant="outline">+91 62828 05682</SquareButton>
                    </div>
                </div>

                <div className="flex flex-col gap-[30px]">
                    <div className="h-[2px] bg-white/14" />
                    <div data-reveal="" className="flex flex-col gap-4 text-[16px] leading-6 lg:flex-row lg:items-center lg:justify-between">
                        <ul className="flex gap-8 lg:order-2">
                            {SOCIAL.map((s) => (
                                <li key={s.label}>
                                    <a
                                        href={s.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group flex flex-col gap-[2px] text-body-dark transition-colors duration-200 ease-out hover:text-off"
                                    >
                                        {s.label}
                                        <span aria-hidden="true" className="h-[2px] w-full bg-brand opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100" />
                                    </a>
                                </li>
                            ))}
                        </ul>
                        <p className="text-mute lg:order-1 lg:w-[320px]">© 2027 Muhammed Rinshad</p>
                        <p className="text-mute lg:order-3 lg:w-[320px] lg:text-right">Kerala, India</p>
                    </div>
                </div>
            </div>
        </footer>
    );
}
