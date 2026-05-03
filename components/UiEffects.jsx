"use client";
import { useEffect } from "react";

export default function UiEffects() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    const nav = document.querySelector(".top-nav");

    root.classList.add("motion-ready");

    const sectionTargets = Array.from(
      document.querySelectorAll(".hero-panel, .section-block, .footer-shell")
    );

    const revealTargets = [...sectionTargets];

    sectionTargets.forEach((section, sectionIndex) => {
      section.classList.add("reveal");
      section.style.setProperty("--reveal-delay", `${Math.min(sectionIndex * 35, 140)}ms`);

      const cardSelectors = [
        ".hero-copy",
        ".hv-root",
        ".surface-card",
        ".experience-card",
        ".project-card",
        ".about-photo",
        ".about-avail",
        ".about-stat",
        ".about-fact-row",
        ".contact-pill",
        ".footer-shell p",
      ].join(", ");

      const cards = Array.from(new Set(section.querySelectorAll(cardSelectors)));

      cards.forEach((card, cardIndex) => {
        card.classList.add("reveal");
        card.style.setProperty("--reveal-delay", `${Math.min(45 + cardIndex * 40, 280)}ms`);
        revealTargets.push(card);
      });
    });

    let observer;
    if (!prefersReducedMotion) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
      );

      revealTargets.forEach((el) => observer.observe(el));
    } else {
      revealTargets.forEach((el) => el.classList.add("is-visible"));
    }

    const anchorLinks = Array.from(document.querySelectorAll('a[href^="#"]'));
    const onAnchorClick = (event) => {
      const href = event.currentTarget.getAttribute("href");
      if (!href || href === "#") return;

      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();
      const navOffset = nav ? nav.getBoundingClientRect().height + 12 : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - navOffset;

      window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });
      history.replaceState(null, "", href);
    };

    anchorLinks.forEach((link) => link.addEventListener("click", onAnchorClick));

    return () => {
      anchorLinks.forEach((link) => link.removeEventListener("click", onAnchorClick));
      if (observer) observer.disconnect();
      root.classList.remove("motion-ready");
      revealTargets.forEach((el) => {
        el.classList.remove("reveal", "is-visible");
        el.style.removeProperty("--reveal-delay");
      });
    };
  }, []);

  return null;
}
