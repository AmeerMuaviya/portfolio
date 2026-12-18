import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { contact, profile } from "@/content/cv";
import { details } from "@/content/details";
import { projects } from "@/content/projects";
import { DetailView } from "./DetailView";
import { SpeculationRules } from "@/components/motion/SpeculationRules";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export const dynamicParams = false;

const find = (slug: string) => projects.find((project) => project.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = find(slug);
  const detail = details[slug];
  if (!project || !detail) return {};
  // Written for search: what someone looking for this kind of work would type.
  const title = `${detail.seo.title} | ${profile.name}`;
  const description = detail.seo.description;
  return {
    title,
    description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: { title, description, url: `${contact.site}/projects/${project.slug}`, type: "article" },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = find(slug);
  const detail = details[slug];
  if (!project || !detail) notFound();

  const index = projects.indexOf(project);
  const previous = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  return (
    <>
      <SpeculationRules scope="home" />
      <DetailView project={project} detail={detail} previous={previous} next={next} />
    </>
  );
}
