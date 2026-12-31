"use client";

import dynamic from "next/dynamic";
import WordTargetInit from "@/components/WordTargetInit";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About, { ABOUT_HOLD_VH } from "@/components/About";
import Education from "@/components/Education";
import Experience from "@/components/Experience";
import TechStack from "@/components/TechStack";
import FeaturedProject from "@/components/FeaturedProject";
import Work from "@/components/Work";
import Footer from "@/components/Footer";
import ProfilePhoto from "@/components/ProfilePhoto";
import ChatBot from "@/components/ChatBot";
import StickyUnder from "@/components/StickyUnder";
import Intro from "@/components/Intro";
import Highlights from "@/components/Highlights";
import EdgeBlur from "@/components/EdgeBlur";
import { motion } from "framer-motion";

const TargetCursor = dynamic(() => import("@/components/TargetCursor"), { ssr: false });

export default function Home() {
  return (
    <main className="min-h-screen selection:bg-gray-cool selection:text-ivory relative overflow-x-clip">
      <Intro />
      <WordTargetInit />
      <TargetCursor
        targetSelector=".cursor-target, a, button"
        spinDuration={2}
        hideDefaultCursor={true}
        parallaxOn={true}
      />
      <Navbar />

      {/*
        Desktop photo: pinned to the right half of the screen. It stays exactly where it is
        while the hero scrolls away, and the sections below slide up over it (they sit above it).
      */}
      <motion.div
        className="fixed top-0 right-0 h-screen hidden lg:block select-none"
        style={{ width: "50%", zIndex: 1 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.15 }}
      >
        <ProfilePhoto objectPosition="bottom" priority />
        {/* Frosted band on the photo bottom, just above where Project highlights slides over it */}
        <EdgeBlur targetId="highlights" edge="top" placement="above" tint={false} />
      </motion.div>

      <div className="relative" style={{ zIndex: 0 }}>
        <Hero />
      </div>

      <div className="relative text-ivory" style={{ zIndex: 2, background: "var(--color-charcoal)" }}>
        <Highlights />
        {/* Stack: About holds still while Tools & Skills slides up over it (like Education over Work) */}
        <div className="relative">
          <StickyUnder>
            <About />
          </StickyUnder>
          {/* Hold: About stays put for this much scrolling while its paragraph reveals */}
          <div aria-hidden="true" style={{ height: `${ABOUT_HOLD_VH}vh` }} />
          <div className="relative" style={{ zIndex: 1, background: "var(--color-charcoal)", boxShadow: "0 -30px 60px rgba(0,0,0,0.35)" }}>
            <TechStack />
          </div>
        </div>
        <FeaturedProject />
        <Work />
        {/* Pulled up one screen: slides over Work's pinned panel (z-20), like a stack */}
        <div className="relative" style={{ zIndex: 25, background: "var(--color-charcoal)", marginTop: "-100svh" }}>
          <Education />
          <Experience />
        </div>
        <Footer />
      </div>

      <ChatBot />
    </main>
  );
}
