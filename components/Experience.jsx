"use client";
import React from "react";
import { portfolioData } from "@/data/portfolioData";
import { BriefcaseIcon } from "./AppIcons";

const Experience = () => {
  return (
    <section id="experience" className="section-shell section-block">
      <div className="section-header">
        <p className="eyebrow">Experience</p>
        <h2 className="title-with-icon">
          <BriefcaseIcon />
          Delivery at devgiant
        </h2>
      </div>

      <div className="experience-grid">
        {portfolioData.experience.map((item) => (
          <article key={`${item.role}-${item.organization}`} className="experience-card">
            {/* Header */}
            <div className="experience-header">
              <div>
                <p className="experience-meta">{item.period}</p>
                <h3>{item.role}</h3>
                {item.linkedIn ? (
                  <a
                    href={item.linkedIn}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="experience-org experience-org-link"
                  >
                    {item.organization} ↗
                  </a>
                ) : (
                  <p className="experience-org">{item.organization}</p>
                )}
              </div>
            </div>

            {/* Summary */}
            {item.summary && (
              <p className="experience-summary">{item.summary}</p>
            )}

            {/* Key Projects */}
            {item.projects && item.projects.length > 0 && (
              <div className="experience-projects">
                <h4 className="experience-subsection-title">Key Projects</h4>
                {item.projects.map((project) => (
                  <div key={project.name} className="experience-project-card">
                    <div className="experience-project-header">
                      <span className="experience-project-name">{project.name}</span>
                      {project.stack && (
                        <span className="experience-project-stack">
                          {project.stack.join(" · ")}
                        </span>
                      )}
                    </div>
                    <ul>
                      {project.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {/* Technical Skills */}
            {item.skills && item.skills.length > 0 && (
              <div className="experience-skills">
                <h4 className="experience-subsection-title">Skills Developed</h4>
                {item.skills.map((skill) => (
                  <div key={skill.title} className="experience-skill-group">
                    <p className="experience-skill-title">{skill.title}</p>
                    <ul>
                      {skill.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {/* Methodology */}
            {item.methodology && item.methodology.length > 0 && (
              <div className="experience-methodology">
                <h4 className="experience-subsection-title">Workflow & Methodology</h4>
                <ul>
                  {item.methodology.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
};

export default Experience;
