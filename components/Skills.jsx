"use client";
import React from "react";
import { portfolioData } from "@/data/portfolioData";
import { BracesIcon, CodeIcon, FolderIcon, ServicesIcon } from "./AppIcons";

const capabilityIcons = [CodeIcon, BracesIcon, ServicesIcon, FolderIcon];

const Skills = () => {
  return (
    <section className="section-shell section-block" id="skills">
      <div className="section-header">
        <p className="eyebrow">Skills</p>
        <h2 className="title-with-icon">
          <CodeIcon />
          Technical Capabilities
        </h2>
      </div>

      <div className="skills-grid">
        {portfolioData.capabilities.map((capability, index) => {
          const Icon = capabilityIcons[index % capabilityIcons.length];
          return (
          <article key={capability.title} className="surface-card capability-card">
            <span className="card-icon"><Icon /></span>
            <h3>{capability.title}</h3>
            <p>{capability.summary}</p>
            <ul className="capability-list">
              {capability.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </article>
        )})}
      </div>
    </section>
  );
};

export default Skills;
