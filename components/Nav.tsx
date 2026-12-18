"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { contact, profile } from "@/content/cv";
import { Icon, type IconName } from "./icons/Icon";
import styles from "./Nav.module.css";

const [firstName, lastName] = profile.name.split(" ");
const sectionIds = ["work", "about", "contact"];

export function Nav() {
  const [activeId, setActiveId] = useState<string | null>(null);
  // Away from the home page there is no hero to land in the nav, so it shows in full,
  // and its links lead back to the sections on the home page.
  const home = usePathname() === "/";
  const base = home ? "" : "/";

  useEffect(() => {
    // The current section is the one crossing a line 40% down the screen.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const { id } = entry.target;
          setActiveId((current) => (entry.isIntersecting ? id : current === id ? null : current));
        }
      },
      { rootMargin: "-40% 0px -60% 0px" },
    );
    for (const id of sectionIds) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [home]);

  // On the home page these are jumps within the page; elsewhere they lead back to it.
  const Anchor = home ? "a" : Link;

  const sectionLink = (id: string, label: string, icon: IconName) => (
    <Anchor
      href={`${base}#${id}`}
      className={styles.link}
      aria-current={activeId === id ? "location" : undefined}
      data-magnet=""
    >
      <Icon name={icon} className={styles.icon} />
      {label}
    </Anchor>
  );

  return (
    <header className={styles.header} data-site-header="" data-away={home ? undefined : ""}>
      <nav className={styles.nav} aria-label="Main">
        <div className={styles.side}>
          {sectionLink("work", "Work", "briefcase")}
          {sectionLink("about", "About", "glasses")}
        </div>

        {/* The hero's own name and portrait land here, and the portrait hands over to the
            same picture, resized for this spot. With reduced motion this copy is simply shown.
            See components/hero/HeroPortrait.tsx. */}
        <Anchor
          href={home ? "#main" : "/"}
          className={styles.brand}
          aria-label={home ? `${profile.name}, back to top` : `${profile.name}, home page`}
        >
          <span className={styles.brandInner} aria-hidden="true">
            <span className={styles.word} data-nav-word="">
              {firstName}
            </span>{" "}
            <span className={styles.face}>
              <Image src="/portrait-header.webp" alt="" fill sizes="46px" quality={95} loading="lazy" />
              <span className={styles.landing} data-nav-face="" />
            </span>
            <span className={styles.word} data-nav-word="">
              {lastName}
            </span>
          </span>
        </Anchor>

        <div className={`${styles.side} ${styles.end}`}>
          {sectionLink("contact", "Contact", "envelope")}
          <a
            href={contact.cv}
            className={styles.link}
            aria-label="CV (PDF, opens in a new tab)"
            target="_blank"
            rel="noopener noreferrer"
            data-magnet=""
          >
            <Icon name="document" className={styles.icon} />
            CV
          </a>
        </div>
      </nav>
    </header>
  );
}
