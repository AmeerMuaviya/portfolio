import Image from "next/image";
import { Button } from "@/components/Button";
import { profile } from "@/content/cv";
import styles from "./Hero.module.css";
import { HeroPortrait } from "./HeroPortrait";

const [firstName, lastName] = profile.name.split(" ");

export function Hero() {
  return (
    <section id="hero" className={styles.hero} aria-label="Introduction">
      <h1 className={styles.title} data-hero-name="">
        <span className={styles.first}>{firstName}</span>{" "}
        <span className={styles.last}>{lastName}</span>
      </h1>

      <HeroPortrait>
        <Image
          src="/portrait-still.webp"
          alt="Line portrait of Ameer Muaviya"
          fill
          priority
          fetchPriority="high"
          sizes="(max-width: 959px) 95vw, 55vw"
          className={styles.portraitImage}
        />
      </HeroPortrait>

      <div className={styles.scrim} aria-hidden="true" />

      <div className={styles.intro}>
        <p className={styles.role}>{profile.title}</p>
        <p className={styles.lede}>{profile.lede}</p>
      </div>

      <div className={styles.actions}>
        <Button variant="solid" href="#work" icon="briefcase">
          See the work
        </Button>
        <Button variant="glass" href="#contact" icon="plane">
          Get in touch
        </Button>
      </div>
    </section>
  );
}
