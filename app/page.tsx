import Intro from "@/components/Intro";
import Hero from "@/components/Hero";
import About from "@/components/About";
import FeaturedProject from "@/components/FeaturedProject";
import Work from "@/components/Work";
import TechStack from "@/components/TechStack";
import Experience from "@/components/Experience";
import Education from "@/components/Education";
import Footer from "@/components/Footer";
import ChatBot from "@/components/ChatBot";
import ScrollReveal from "@/components/site/ScrollReveal";
import StickyUnder from "@/components/StickyUnder";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-x-clip bg-ink font-grotesk text-off selection:bg-brand selection:text-ink">
      <Intro />
      {/* Stack: the hero holds still and the rest of the page slides up over it */}
      <StickyUnder className="bg-off">
        <Hero />
      </StickyUnder>
      <div className="relative z-[1]">
        {/* About holds while its paragraph reveals, then the rest slides up over it */}
        <About />
        <div className="relative z-[1]">
          <FeaturedProject />
          <Work />
          <TechStack />
          <Experience />
          <Education />
          <Footer />
        </div>
      </div>
      <ChatBot />
      <ScrollReveal />
    </main>
  );
}
