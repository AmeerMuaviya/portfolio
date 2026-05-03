"use client";
import React from "react";
import { portfolioData } from "@/data/portfolioData";
import { GraduationIcon } from "./AppIcons";

const Education = () => {
  return (
    <section className="section-shell section-block" id="education">
      <div className="section-header">
        <p className="eyebrow">Education</p>
        <h2 className="title-with-icon">
          <GraduationIcon />
          Academic Background
        </h2>
      </div>

      <div className="education-grid">
        {portfolioData.education.map((item) => (
          <article key={`${item.title}-${item.period}`} className="surface-card education-card">
            <span className="card-icon"><GraduationIcon /></span>
            <p className="experience-meta">{item.period}</p>
            <h3>{item.title}</h3>
            <p className="experience-org">{item.institution}</p>
            <p>{item.details}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Education;
