import { Icon, type IconName } from "@/components/icons/Icon";
import { TechLogo } from "@/components/work/TechLogo";
import { WordPortrait } from "@/components/about/WordPortrait";
import {
  delivery,
  education,
  job,
  languages,
  moreWork,
  outsideWork,
  pagestencil,
  platforms,
  profile,
  role,
  skills,
} from "@/content/cv";
import styles from "./About.module.css";

const split = (items: string) => items.split(/, (?![^(]*\))/);

// What the portrait is written in while each part is being read. Same order as below.
const topics = [
  [profile.name, profile.title, ...profile.focus],
  [job.company, job.role, ...[...platforms, pagestencil, ...moreWork].map((project) => project.name)],
  ...skills.map((skill) => split(skill.items)),
  [education.degree, ...split(education.school)],
  split(languages),
  [...outsideWork.words],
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
  "Outside work": "dumbbell",
};

const facts = [
  ...skills.map((skill) => ({ term: skill.group, text: skill.items, list: split(skill.items) })),
  { term: "Education", text: `${education.degree}, ${education.school}. ${education.status}` },
  { term: "Languages", text: languages },
  { term: "Outside work", text: outsideWork.text },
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
            <Icon name="glasses" />
            About
          </h2>
          <p className={styles.summary}>{profile.summary}</p>
          <p className={styles.now}>
            Currently building{" "}
            <a href={`#${pagestencil.slug}`} className={styles.nowLink} data-magnet="">
              {pagestencil.name}
            </a>
            , my own {pagestencil.kind}.
          </p>
        </div>

        <div className={styles.topic} data-topic="1">
          <h3 className={styles.term}>
            <Icon name="devgiant" />
            {job.company}
          </h3>
          <p className={styles.role}>
            {job.role}, {job.place}, <time dateTime="2024-05">May 2024</time> – Present
          </p>
          <p className={styles.desc}>{job.about}</p>
          <p className={styles.desc}>{role}</p>
          <p className={styles.desc}>{delivery}</p>
        </div>

        <dl>
          {facts.map((fact, i) => (
            <div key={fact.term} className={styles.topic} data-topic={i + 2}>
              <dt className={styles.term}>
                <Icon name={icons[fact.term]} />
                {fact.term}
              </dt>
              <dd className={styles.desc}>
                {"list" in fact ? (
                  <ul className={styles.skills}>
                    {fact.list.map((item) => (
                      <li key={item} className={styles.skill}>
                        <TechLogo name={item} className={styles.logo} />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  fact.text
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
