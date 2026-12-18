import { Footer } from "@/components/Footer";
import { PageSwap } from "@/components/motion/PageSwap";
import { StructuredData } from "@/components/StructuredData";
import { Hero } from "@/components/hero/Hero";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Work } from "@/components/sections/Work";

export default function HomePage() {
  return (
    <PageSwap>
      <main id="main">
        <StructuredData />
        <Hero />
        <Work />
        <About />
        <Contact />
      </main>
      <Footer />
    </PageSwap>
  );
}
