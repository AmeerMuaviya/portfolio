import type { CSSProperties } from "react";
import Link from "next/link";
import { Button } from "@/components/Button";
import { Shared } from "@/components/motion/PageSwap";
import { Footer } from "@/components/Footer";
import { Icon } from "@/components/icons/Icon";
import { drawings, icons } from "@/components/sections/Work";
import { Drawing } from "@/components/work/Drawing";
import type { SceneName } from "@/components/work/scenes";
import { figures } from "@/components/story/figures";
import { StoryMotion } from "@/components/story/StoryMotion";
import { PageStencilLogo } from "@/components/work/pagestencilMark";
import { SignDemo } from "@/components/work/SignDemo";
import { TechLogo } from "@/components/work/TechLogo";
import work from "@/components/work/Work.module.css";
import type { Project } from "@/content/cv";
import type { Detail } from "@/content/details";
import d from "./detail.module.css";
import { Rich } from "./Rich";

const hasDrawing = (slug: string): slug is SceneName => slug in drawings;

/**
 * A project page that leads with the facts: what it is and everything that was built,
 * on the first screen. The depth, one explaining drawing and the demo come after.
 */
export function DetailView({
  project,
  detail,
  previous,
  next,
}: {
  project: Project;
  detail: Detail;
  previous: Project;
  next: Project;
}) {
  const Sketch = detail.figure ? figures[detail.figure.key] : undefined;
  const icon = icons[project.slug];
  const stack = detail.stack ?? project.stack;

  return (
    <>
      <main id="main" className={d.page}>
        <section className={d.top} aria-labelledby="name">
          <div className={d.lead}>
            <div className={d.links}>
              <Button href="/#work" icon="briefcase">
                All work
              </Button>
              {project.site ? (
                <Button href={project.site} icon="globe" target="_blank" rel="noopener noreferrer">
                  {project.site.replace("https://", "")}
                </Button>
              ) : null}
            </div>
            <h1 id="name" className={d.name}>
              <Shared name={`project-name-${project.slug}`}>
                <span>
                  {project.name}
                  <Shared name={`project-icon-${project.slug}`}>
                    {icon === "pagestencil-logo" ? (
                      <PageStencilLogo className={d.nameMark} />
                    ) : icon ? (
                      <Icon name={icon} className={d.nameIcon} />
                    ) : null}
                  </Shared>
                </span>
              </Shared>
            </h1>
            <p className={d.what}>{detail.pitch}</p>
          </div>

          <dl className={d.facts}>
              {detail.facts.map(([term, value]) => (
                <div key={term} className={d.fact}>
                  <dt>{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
              {stack ? (
                <div className={d.fact}>
                  <dt>Stack</dt>
                  <dd>
                    <ul className={d.tools}>
                      {stack.map((tool) => (
                        <li key={tool}>
                          <TechLogo name={tool} className={d.logo} />
                          {tool}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ) : null}
              {detail.infra ? (
                <div className={d.fact}>
                  <dt>Infrastructure</dt>
                  <dd>
                    <ul className={d.tools}>
                      {detail.infra.map((tool) => (
                        <li key={tool}>
                          <TechLogo name={tool} className={d.logo} />
                          {tool}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ) : null}
          </dl>

          <div className={d.built}>
            <h2 className={d.builtTitle}>What I built</h2>
            <div className={d.groups} data-count={detail.built.length}>
              {detail.built.map((group) => (
                <section key={group.group} className={d.group} aria-label={group.group}>
                  <h3 className={d.groupTitle}>
                    <Icon name={group.icon} className={d.groupIcon} />
                    {group.group}
                  </h3>
                  <ul className={d.items}>
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        </section>

        <div className={d.story}>
          {detail.story.map((part, i) => (
            <section key={part.heading} className={d.chapter} aria-labelledby={`story-${i}`}>
              <h2 id={`story-${i}`} className={d.chapterTitle}>
                {part.heading}
              </h2>
              <div className={d.chapterText}>
                {part.steps ? (
                  <div className={d.prose}>
                    {part.body.map((paragraph) => (
                      <p key={paragraph}>
                        <Rich text={paragraph} />
                      </p>
                    ))}
                  </div>
                ) : (
                  part.body.map((paragraph) => <p key={paragraph}>
                        <Rich text={paragraph} />
                      </p>)
                )}
                {part.steps ? (
                  <ol className={d.steps} style={{ "--count": part.steps.length } as CSSProperties}>
                    {part.steps.map((step, n) => (
                      <li key={step} style={{ "--n": n } as CSSProperties}>
                        <Rich text={step} />
                      </li>
                    ))}
                  </ol>
                ) : null}
              </div>
            </section>
          ))}
        </div>

        {detail.figure && Sketch ? (
          <section className={d.explain} aria-labelledby="explain">
            <div className={d.explainText}>
              <h2 id="explain" className={d.sectionTitle}>
                {detail.figure.heading}
              </h2>
              <p>{detail.figure.body}</p>
            </div>
            <div className={d.explainFigure}>
              <Sketch />
            </div>
            <StoryMotion still />
          </section>
        ) : null}

        {detail.demo ? (
          <section className={d.demo} aria-labelledby="demo">
            <div className={d.demoText}>
              <h2 id="demo" className={d.sectionTitle}>
                {detail.demo.heading}
              </h2>
              <p>{detail.demo.body}</p>
            </div>
            <div className={`${work.stage} ${d.stage}`} data-scene={project.slug}>
              {hasDrawing(project.slug) ? (
                <div className={work.visual}>
                  <Drawing scene={project.slug} label={drawings[project.slug]} className={work.drawing} />
                </div>
              ) : (
                <SignDemo />
              )}
            </div>
          </section>
        ) : null}

        <section className={d.close} aria-labelledby="close">
          <div className={d.closeText}>
            <h2 id="close" className={d.sectionTitle}>
              {detail.close.heading}
            </h2>
            <p>{detail.close.body}</p>
          </div>
          <ul className={d.offers}>
            {detail.close.offers.map((offer) => (
              <li key={offer}>{offer}</li>
            ))}
          </ul>
        </section>

        <nav className={d.pager} aria-label="More projects" data-pager="">
          <Link href={`/projects/${previous.slug}`} className={d.step} data-magnet="" transitionTypes={["back"]}>
            <span className={d.stepWord}>Previous project</span>
            <span className={d.stepName}>{previous.name}</span>
          </Link>
          <Button href="/#contact" variant="solid" icon="plane">
            Get in touch
          </Button>
          <Link href={`/projects/${next.slug}`} className={d.step} data-magnet="" transitionTypes={["forward"]}>
            <span className={d.stepWord}>Next project</span>
            <span className={d.stepName}>{next.name}</span>
          </Link>
        </nav>
      </main>
      <Footer />
    </>
  );
}
