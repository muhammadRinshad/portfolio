import type { Metadata } from "next";
import HacaCaseStudy from "@/components/haca/HacaCaseStudy";

const title = "HACA Case Study — Muhammed Rinshad";
const description =
    "How I built Haris & Co Academy's production platform: a 73+ page SEO-focused Next.js site, an admin CMS and an HR careers portal on Node.js, Express and MongoDB.";

export const metadata: Metadata = {
    title,
    description,
    openGraph: {
        title,
        description,
        type: "article",
        images: [{ url: "/projects/haca%20banner.webp", width: 1254, height: 1254, alt: "HACA" }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/projects/haca%20banner.webp"] },
};

export default function Page() {
    return <HacaCaseStudy />;
}
