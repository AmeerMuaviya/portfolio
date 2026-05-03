"use client";
import React from "react";
import { portfolioData } from "@/data/portfolioData";
import HeroVisual from "./HeroVisual";
import { SparklesIcon } from "./AppIcons";

const Banner = () => {
  return (
    <section className="section-shell hero-panel" id="home">
      <div className="hero-copy">
        <p className="eyebrow title-with-icon">
          <SparklesIcon />
          Full Stack Software Engineer
        </p>
        <h1 className="hero-title">{portfolioData.profile.name}</h1>
        <h2 className="hero-subtitle">{portfolioData.profile.currentRole}</h2>
        <p className="hero-summary">{portfolioData.profile.summary}</p>
        <div className="hero-actions">
          <a className="btn-primary" href="#projects">
            View Work
          </a>
          <a className="btn-secondary" href={portfolioData.profile.cvPath} download>
            Download CV
          </a>
        </div>
      </div>
      <HeroVisual />
    </section>
  );
};

export default Banner;
