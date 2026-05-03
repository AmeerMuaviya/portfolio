"use client";
import React from "react";
import { portfolioData } from "@/data/portfolioData";
import { FolderIcon } from "./AppIcons";

const Projects = () => {
  return (
    <section id="projects" className="section-shell section-block">
      <div className="section-header">
        <p className="eyebrow">Projects</p>
        <h2 className="title-with-icon">
          <FolderIcon />
          Key Projects Delivered at devgiant
        </h2>
      </div>

      <div className="projects-grid">
        {portfolioData.projects.map((project) => (
          <article key={project.id} className="surface-card project-card">
            <span className="card-icon"><FolderIcon /></span>
            <p className="experience-meta">{project.context}</p>
            <h3>{project.title}</h3>
            <p>{project.shortDescription}</p>
            <ul className="capability-list">
              {project.details.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Projects;
