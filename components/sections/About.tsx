import { Icon, type IconName } from "@/components/icons/Icon";
import { WordPortrait } from "@/components/about/WordPortrait";
import { delivery, education, job, languages, moreWork, pagewright, platforms, profile, skills } from "@/content/cv";
import styles from "./About.module.css";

const split = (items: string) => items.split(/, (?![^(]*\))/);

// What the portrait is written in while each part is being read. Same order as below.
const topics = [
  [profile.name, profile.title, ...profile.focus],
  [job.company, job.role, ...[...platforms, pagewright, ...moreWork].map((project) => project.name)],
  ...skills.map((skill) => split(skill.items)),
  [education.degree, ...split(education.school)],
  split(languages),
];

const icons: Record<string, IconName> = {
  Backend: "server",
  Frontend: "browser",
  "Data and architecture": "database",
  "Cloud and infrastructure": "cloud",
  Integrations: "plug",
  Security: "padlock",
  Education: "cap",
  Languages: "bubbles",
};

const facts = [
  ...skills.map((skill) => ({ term: skill.group, text: skill.items })),
  { term: "Education", text: `${education.degree}, ${education.school}. ${education.status}` },
  { term: "Languages", text: languages },
];

export function About() {
  return (
    <section id="about" className={styles.section} aria-labelledby="about-heading" data-later="">
      <div className={styles.stage}>
        <WordPortrait
          topics={topics}
          label={`Portrait of ${profile.name}, drawn with the words of the skills listed beside it.`}
          className={styles.portrait}
        />
      </div>

      <div className={styles.text}>
        <div className={styles.topic} data-topic="0">
          <h2 id="about-heading" className={styles.heading}>
            About
            <Icon name="glasses" size="lg" />
          </h2>
          <p className={styles.summary}>{profile.summary}</p>
        </div>

        <div className={styles.topic} data-topic="1">
          <h3 className={styles.term}>
            <Icon name="laptop" size="term" />
            {job.company}
          </h3>
          <p className={styles.role}>
            {job.role}, {job.place}, <time dateTime="2024-05">May 2024</time> – Present
          </p>
          <p className={styles.desc}>{job.about}</p>
          <p className={styles.desc}>{delivery}</p>
        </div>

        <dl>
          {facts.map(({ term, text }, i) => (
            <div key={term} className={styles.topic} data-topic={i + 2}>
              <dt className={styles.term}>
                <Icon name={icons[term]} size="term" />
                {term}
              </dt>
              <dd className={styles.desc}>{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
