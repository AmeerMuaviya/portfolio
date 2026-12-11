import type { Metadata } from "next";
import { Button } from "@/components/Button";
import { profile } from "@/content/cv";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: `Page not found — ${profile.name}`,
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main id="main" className={styles.page}>
      <h1 className={styles.title}>This page doesn&rsquo;t exist</h1>
      <p className={styles.text}>The link may be old or mistyped. Everything is on the home page.</p>
      <Button variant="solid" href="/">
        Go to the home page
      </Button>
    </main>
  );
}
