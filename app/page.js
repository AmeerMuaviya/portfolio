"use client";
import About from "@/components/About";
import Banner from "@/components/Banner";
import Contact from "@/components/Contact";
import Education from "@/components/Education";
import Experience from "@/components/Experience";
import Footer from "@/components/Footer";
import Languages from "@/components/Skills";
import Navbar from "@/components/Navbar";
import Projects from "@/components/Projects";
import Services from "@/components/Services";
import UiEffects from "@/components/UiEffects";

export default function Home() {
  return (
    <main className="site-shell">
      <UiEffects />
      <Navbar />
      <Banner />
      <About />
      <Experience />
      <Education />
      <Languages />
      <Services />
      <Projects />
      <Contact />
      <Footer />
    </main>
  );
}
