"use client";
import React from "react";
import Image from "next/image";
import Download from "./svg/Download";
import { portfolioData } from "@/data/portfolioData";
import { CodeIcon, UserIcon } from "./AppIcons";

const stats = [
  { value: "2+", label: "Years Experience" },
  { value: "3+", label: "Production Systems" },
  { value: "5+", label: "Tech Integrations" },
  { value: "5", label: "Enterprise Modules" },
];

const About = () => {
  return (
    <section id="intro" className="section-shell section-block">
      <div className="section-header">
        <p className="eyebrow">About</p>
        <h2 className="title-with-icon">
          <UserIcon />
          Professional Snapshot
        </h2>
      </div>

      <div className="about-grid">
        {/* ── Left: Photo ── */}
        <div className="about-photo-col">
          <div className="about-photo-accent" />
          <div className="about-photo">
            <Image
              src="/images/ME.png"
              alt={portfolioData.profile.name}
              fill
              sizes="320px"
              className="about-photo-img"
            />
          </div>
          {/* Floating availability chip */}
          <div className="about-avail">
            <span className="about-avail-dot" />
            Open to opportunities
          </div>
        </div>

        {/* ── Right: Content ── */}
        <div className="about-content">
          <p className="about-bio">
            I build practical, production-grade products that solve real business
            problems — from internal automation to client-facing platforms. My
            strength is translating complex requirements into systems that are
            clean, scalable, and maintainable across the full stack.
          </p>

          {/* Stats */}
          <div className="about-stats">
            {stats.map((s) => (
              <div key={s.label} className="about-stat">
                <span className="card-icon"><CodeIcon /></span>
                <span className="about-stat-value">{s.value}</span>
                <span className="about-stat-label">{s.label}</span>
              </div>
            ))}
          </div>

          {/* Fact rows */}
          <dl className="about-facts">
            {portfolioData.aboutFacts.map((fact) => (
              <div key={fact.label} className="about-fact-row">
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>

          <a href={portfolioData.profile.cvPath} download className="btn-primary">
            Download CV <Download />
          </a>
        </div>
      </div>
    </section>
  );
};

export default About;
