"use client";
import React from "react";
import { portfolioData } from "@/data/portfolioData";
import { ServicesIcon } from "./AppIcons";

const Services = () => {
  return (
    <section className="section-shell section-block" id="services">
      <div className="section-header">
        <p className="eyebrow">Services</p>
        <h2 className="title-with-icon">
          <ServicesIcon />
          What I Can Deliver
        </h2>
      </div>

      <div className="services-grid">
        {portfolioData.services.map((service) => (
          <article key={service.title} className="surface-card">
            <span className="card-icon"><ServicesIcon /></span>
            <h3>{service.title}</h3>
            <p>{service.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Services;
