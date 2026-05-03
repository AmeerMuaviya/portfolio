'use client'
import React from "react";
import { portfolioData } from "@/data/portfolioData";
import { SparklesIcon } from "./AppIcons";

const Footer = () => {
  return (
    <footer className="section-shell footer-shell">
      <p>
        <span className="footer-inline-icon"><SparklesIcon /></span>
        Thanks for reviewing my portfolio. If your team needs hands-on
        full-stack delivery, Shopify GraphQL implementation, or product
        automation support, I would be glad to collaborate.
      </p>
      <p>
        © {new Date().getFullYear()} {portfolioData.profile.name} · Lahore,
        Pakistan
      </p>
    </footer>
  );
};

export default Footer;
