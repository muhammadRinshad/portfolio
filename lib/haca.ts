// Content for the HACA featured project (home section + /projects/haca case study).

export const SITE = "https://harisandcoacademy.com";

export const haca = {
    name: "HACA",
    fullName: "Haris & Co Academy",
    tagline: "Full-Stack Website & Admin Platform",
    role: "Full-Stack Developer",
    timeline: "Feb 2026 – Jan 2027",
    type: "Production website for an ed-tech academy",
    summary:
        "I built and maintain HACA's public website and the in-house tools behind it: a fast, SEO-focused marketing site, an admin panel where the team manages content without touching code, and an HR portal for hiring.",
    liveUrl: SITE,
};

export const stats = [
    { value: 73, suffix: "+", label: "Pages shipped" },
    { value: 25, suffix: "+", label: "Local SEO pages" },
    { value: 35, suffix: "+", label: "Pages with JSON-LD" },
    { value: 785, suffix: "+", label: "Commits" },
];

export const schools = [
    { name: "Tech School", href: `${SITE}/tech-school`, color: "#7C5CFF", image: "/projects/tech%20school%20banner.webp" },
    { name: "Marketing School", href: `${SITE}/marketing-school`, color: "#FF7A45", image: "/projects/marketing%20school%20banner.webp" },
    { name: "Design School", href: `${SITE}/design-school`, color: "#F0457E", image: "/projects/design%20school%20banner.webp" },
];

export const pillars = [
    {
        kicker: "01 · Public",
        title: "Marketing website",
        text: "73+ pages across three schools, built for speed and search, with campaign landing pages and a local SEO setup.",
    },
    {
        kicker: "02 · Internal",
        title: "Admin CMS",
        text: "One dashboard where the content team manages blogs, courses, mentors, placements and events without a developer.",
    },
    {
        kicker: "03 · Internal",
        title: "HR careers portal",
        text: "HR manages departments and openings. Resumes are stored privately and downloaded through short-lived signed links.",
    },
];

export const goals = [
    {
        title: "Rank in local searches",
        text: "Students search by course and city. The site needed a page for each of those searches, with structured data.",
    },
    {
        title: "Let teams work on their own",
        text: "Marketing, content and HR needed to update the site and post jobs without waiting for a developer.",
    },
    {
        title: "Never lose a lead",
        text: "Every enquiry had to reach the CRM and the team's sheets, even when Google was slow or down.",
    },
    {
        title: "Handle hiring securely",
        text: "Applicants' resumes had to stay private, be easy for HR to download, and not be kept forever.",
    },
];

export type DeepDiveId = "website" | "cms" | "hr" | "leads";

export const deepDives: { id: DeepDiveId; tag: string; title: string; lead: string; points: string[] }[] = [
    {
        id: "website",
        tag: "03.a",
        title: "Website & SEO",
        lead: "73+ pages with a section for each school, built to rank in local searches.",
        points: [
            "Separate sections for the Tech, Marketing and Design schools",
            "Course pages, blog, case studies, success stories, mentors, careers, webinars and the Creators Club",
            "Campaign landing pages: AI Marketing, Data Analytics with AI, Python with AI, Social Media Careers",
            "25+ location pages targeting city searches across Kerala and the UAE",
            "Structured data (JSON-LD) on 35+ pages, a dynamic sitemap, robots.txt and per-page metadata",
            "A slug migration script so URLs could change without losing rankings",
        ],
    },
    {
        id: "cms",
        tag: "03.b",
        title: "Admin CMS",
        lead: "The content team updates the site on their own.",
        points: [
            "One dashboard for every content type the site shows",
            "Block-based blog builder that prompts for image alt text",
            "Drag-and-drop mentor ordering (dnd-kit), placement image cropping and batch upload",
            "A \"shows on\" picker that controls which school pages each card appears on",
        ],
    },
    {
        id: "hr",
        tag: "03.c",
        title: "HR careers portal",
        lead: "Hiring from job post to resume download.",
        points: [
            "HR manages departments and job openings with a rich-text (Tiptap) description editor",
            "Resumes are stored as private Cloudinary files and downloaded through short-lived signed links",
            "Old applications are cleaned up automatically",
        ],
    },
    {
        id: "leads",
        tag: "03.d",
        title: "Lead & form tracking",
        lead: "Every funnel event is captured. None are lost.",
        points: [
            "Enquiry popup and enquire page connected to LeadSquared CRM",
            "Every funnel event (popup shown, closed or submitted; page visit; enquiry submitted) is saved to MongoDB straight away",
            "Events sync to Google Sheets in batches every minute, into an \"All Leads\" tab plus one tab per week (IST). Batching keeps the sync well under the API quota",
        ],
    },
];

export const cmsContentTypes = [
    "Blogs", "Courses", "Mentors", "Testimonials", "Placement cards", "Case studies",
    "Webinars", "Founder videos", "Culture photos", "LinkedIn posts", "Events",
];

export const hrFlow = [
    { step: "Apply", text: "Applicant uploads a resume" },
    { step: "Store", text: "Private Cloudinary file" },
    { step: "Download", text: "Short-lived signed link for HR" },
    { step: "Clean up", text: "Old applications removed" },
];

export const pipeline = [
    { step: "Capture", text: "Popup, page visit and enquiry events" },
    { step: "Persist", text: "Written to MongoDB straight away" },
    { step: "Batch", text: "Queued and flushed every minute" },
    { step: "Sync", text: "Google Sheets: All Leads + weekly IST tabs" },
];

export const stack = [
    { group: "Frontend", items: ["Next.js 16 (App Router)", "React 19", "TypeScript", "Tailwind CSS 4", "shadcn / Radix UI"] },
    { group: "Animation", items: ["Framer Motion", "GSAP", "OGL (WebGL)", "Cobe 3D globe"] },
    { group: "Forms & Content", items: ["React Hook Form", "Zod", "Tiptap editor"] },
    { group: "Backend", items: ["Node.js", "Express 5", "MongoDB", "Mongoose"] },
    { group: "Integrations", items: ["Cloudinary", "Google Sheets API", "LeadSquared CRM", "GTM", "Microsoft Clarity"] },
    { group: "Security", items: ["JWT auth", "bcrypt", "Helmet", "CORS allow-list", "HTML sanitizing", "Custom rate limiter"] },
];

export const highlights = [
    "785+ commits over about 10 months of active development",
    "The marketing, content and HR teams handle routine updates themselves, without a developer",
    "Built for performance and accessibility: Cloudinary image loader, critical CSS inlining, axe-core checks",
];

const p = (path: string, label: string) => ({ label, href: `${SITE}${path}` });

export const campaignPages = [
    p("/ai-marketing", "AI Marketing"),
    p("/data-analytics-with-AI", "Data Analytics with AI"),
    p("/python-development-with-AI", "Python with AI"),
    p("/social-media-careers", "Social Media Careers"),
];

export const localSeoPages = [
    p("/digital-marketing-course-in-kerala", "Digital marketing · Kerala"),
    p("/digital-marketing-course-in-kochi", "Digital marketing · Kochi"),
    p("/digital-marketing-course-in-calicut", "Digital marketing · Calicut"),
    p("/digital-marketing-course-in-trivandrum", "Digital marketing · Trivandrum"),
    p("/data-analytics-course-in-kerala", "Data analytics · Kerala"),
    p("/python-course-in-calicut", "Python · Calicut"),
    p("/ui-ux-design-course-in-calicut", "UI/UX · Calicut"),
    p("/graphic-designing-course-in-kerala", "Graphic design · Kerala"),
    p("/video-editing-course-in-calicut", "Video editing · Calicut"),
    p("/ae/digital-marketing-course-in-dubai", "Digital marketing · Dubai"),
];

/** Public pages of the HACA site, grouped for the homepage page explorer.
 *  Left out: Finance School + its blog posts, test/system pages, admin/HR logins and [slug] templates. */
// Public pages, from the site's sitemap. Test, system and login-only pages are left out.
export const pageGroups: { id: string; label: string; pages: { label: string; path: string; href: string }[] }[] = [
    {
        id: "brand", label: "Brand pages", pages: [
            ["/", "Home"],
            ["/about", "About"],
            ["/success-story", "Success stories"],
            ["/marketing-school/success-story", "Marketing success stories"],
            ["/tech-school/success-story", "Tech success stories"],
            ["/design-school/success-story", "Design success stories"],
            ["/tech-school/tech-projects", "Tech projects"],
            ["/design-school/projects", "Design projects"],
            ["/case-studies", "Case studies"],
            ["/mentors", "Mentors"],
            ["/courses", "All courses"],
            ["/marketing-school", "Marketing School"],
            ["/marketing-school/courses", "Marketing courses"],
            ["/tech-school", "Tech School"],
            ["/tech-school/tech-courses", "Tech courses"],
            ["/design-school", "Design School"],
            ["/design-school/courses", "Design courses"],
            ["/design-school/courses/creative-design", "Creative design"],
            ["/design-school/courses/ai-graphic-design", "AI graphic design"],
            ["/design-school/courses/video-editing-and-production", "Video editing & production"],
            ["/finance-school", "Finance School"],
            ["/blog", "Blog"],
            ["/blog/career-in-accounting-and-finance", "Career in accounting & finance"],
            ["/blog/non-cash-expenses", "Non-cash expenses"],
            ["/blog/top-4-tools-used-in-accounting", "Top 4 accounting tools"],
            ["/blog/what-is-financial-planning", "What is financial planning"],
            ["/blog/what-is-tax-planning", "What is tax planning"],
            ["/careers", "Careers"],
            ["/creators-club", "Creators Club"],
            ["/contact", "Contact"],
            ["/enquire", "Enquire"],
            ["/ae", "HACA UAE"],
            ["/privacy-policy", "Privacy policy"],
            ["/terms-conditions", "Terms & conditions"],
        ].map(([path, label]) => ({ label, path, href: `${SITE}${path}` })),
    },
    {
        id: "seo", label: "SEO pages", pages: [
            ["/ai-marketing", "AI Marketing"],
            ["/data-analytics-with-AI", "Data Analytics with AI"],
            ["/python-development-with-AI", "Python Development with AI"],
            ["/social-media-careers", "Social Media Careers"],
            ...["kerala", "calicut", "kannur", "kasaragod", "kochi", "kollam", "malappuram", "malayalam", "palakkad", "thrissur", "trivandrum", "wayanad"]
                .map((c) => [`/digital-marketing-course-in-${c}`, `Digital marketing · ${c[0].toUpperCase()}${c.slice(1)}`]),
            ["/online-digital-marketing-course-in-india", "Digital marketing · Online, India"],
            ["/coding-courses-in-kerala", "Coding · Kerala"],
            ["/data-analytics-course-in-kerala", "Data analytics · Kerala"],
            ["/data-analytics-course-in-trivandrum", "Data analytics · Trivandrum"],
            ["/online-data-analytics-course-in-kerala", "Data analytics · Online, Kerala"],
            ["/python-course-in-calicut", "Python · Calicut"],
            ["/graphic-design-classes-online", "Graphic design · Online"],
            ["/graphic-designing-course-in-calicut", "Graphic design · Calicut"],
            ["/graphic-designing-course-in-kerala", "Graphic design · Kerala"],
            ["/ui-ux-design-course-in-calicut", "UI/UX design · Calicut"],
            ["/video-editing-course-in-calicut", "Video editing · Calicut"],
            ["/video-editing-and-production-course-in-kerala", "Video editing · Kerala"],
            ["/ae/digital-marketing-course-in-dubai", "Digital marketing · Dubai"],
            ["/ae/digital-marketing-course-in-sharjah", "Digital marketing · Sharjah"],
        ].map(([path, label]) => ({ label, path, href: `${SITE}${path}` })),
    },
];
