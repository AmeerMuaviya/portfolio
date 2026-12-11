import { Icon, type IconName } from "@/components/icons/Icon";
import { CardStack } from "@/components/work/CardStack";
import { Drawing } from "@/components/work/Drawing";
import { SignDemo } from "@/components/work/SignDemo";
import type { SceneName } from "@/components/work/scenes";
import styles from "@/components/work/Work.module.css";
import { projects } from "@/content/projects";

// What each drawing shows, for people who cannot see it.
const drawings: Record<SceneName, string> = {
  dealverse:
    "Two hands pass the papers of a property transfer to each other: FICA documents, bond approval, transfer duty. Then the deal is registered and they shake hands.",
  "agency-website-platform": 
    "One server surrounded by dozens of small websites. Each update it sends out refreshes every one of them.",
  pagewright: "Printed pages whose text wraps around a movable portrait and flows on to the next page.",
  propverse:
    "One property goes through the platform: it is listed, published on three portals, sent out on WhatsApp, buyers come to see it, and the board turns from for sale to sold.",
  "enterprise-service-management": "Five linked rings, one for each application, with a job passing through them.",
  "shopify-catalog-automation": "A wide stream of products passes through one narrow gate and splits between five stores.",
  "internal-erp": "Six strands, one for each department, braid into a single rope.",
};

const icons: Record<string, IconName> = {
  signverse: "pen",
  dealverse: "key",
  "agency-website-platform": "globe",
  pagewright: "pages",
  propverse: "house",
  "enterprise-service-management": "gear",
  "shopify-catalog-automation": "bag",
  "internal-erp": "pie",
};

const hasDrawing = (slug: string): slug is SceneName => slug in drawings;

export function Work() {
  return (
    <section id="work" className={styles.section} aria-labelledby="work-heading">
      <div className={styles.opening}>
        <h2 id="work-heading" className={styles.heading}>
          Work
          <Icon name="briefcase" size="lg" />
        </h2>
        <p className={styles.note}>Drawings of what each product does, not screenshots. They react to you.</p>
      </div>

      <CardStack>
        {projects.map((project) => (
          <article
            key={project.slug}
            id={project.slug}
            className={styles.card}
            aria-labelledby={`${project.slug}-name`}
            data-card=""
            data-scene={project.slug}
          >
            <div className={styles.info} data-later="">
              <div>
                <Icon name={icons[project.slug]} className={styles.icon} size="card" />
                <h3 id={`${project.slug}-name`} className={styles.name}>{project.name}</h3>
                <p className={styles.kind}>
                  {project.kind}
                  {project.slug === "pagewright" ? ", not public yet" : ""}
                </p>
              </div>
              <div className={styles.copy}>
                {project.stack ? (
                  <dl className={styles.tools}>
                    <dt className={styles.srOnly}>Built with</dt>
                    <dd>{project.stack.join(", ")}</dd>
                  </dl>
                ) : null}
                {project.points.map((point) => (
                  <p key={point}>{point}</p>
                ))}
              </div>
            </div>
            {hasDrawing(project.slug) ? (
              <div className={styles.visual}>
                <Drawing scene={project.slug} label={drawings[project.slug]} className={styles.drawing} />
              </div>
            ) : (
              <SignDemo />
            )}
            <div className={styles.shade} data-shade="" aria-hidden="true" />
          </article>
        ))}
      </CardStack>
    </section>
  );
}
