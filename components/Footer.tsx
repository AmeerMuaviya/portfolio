import { contact, profile } from "@/content/cv";
import { FooterName } from "./FooterName";
import styles from "./Footer.module.css";

/** Closes the page the way the hero opens it: with the name, in the big type. */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <FooterName name={profile.name} />
      <div className={styles.row}>
        <p className={styles.note}>
          © {new Date().getFullYear()} {profile.name}. {profile.location}.
        </p>
        <ul className={styles.links}>
          <li>
            <a href={contact.github} target="_blank" rel="noopener noreferrer" className={styles.link} data-magnet="">
              GitHub
            </a>
          </li>
          <li>
            <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className={styles.link} data-magnet="">
              LinkedIn
            </a>
          </li>
          <li>
            <a href="#main" className={styles.link} data-magnet="">
              Back to top
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
