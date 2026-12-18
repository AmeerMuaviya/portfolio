import type { MetadataRoute } from "next";
import { contact } from "@/content/cv";
import { projects } from "@/content/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${contact.site}/` },
    ...projects.map((project) => ({ url: `${contact.site}/projects/${project.slug}` })),
    { url: `${contact.site}${contact.cv}` },
  ];
}
