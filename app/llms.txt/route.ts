import {
  contact,
  delivery,
  role,
  education,
  job,
  languages,
  outsideWork,
  profile,
  skills,
} from "@/content/cv";
import { projects } from "@/content/projects";

export const dynamic = "force-static";

/** The whole profile as plain Markdown, for AI assistants and recruiting tools. */
export function GET() {
  const entries = projects.map((project) =>
    [
      `### [${project.name}](${contact.site}/#${project.slug})`,
      project.kind,
      ...(project.site ? [`Website: [${project.site.replace("https://", "")}](${project.site})`] : []),
      ...(project.repo ? [`Source: [GitHub](${project.repo})`] : []),
      ...(project.stack ? [`Built with: ${project.stack.join(", ")}`] : []),
      ...project.points.map((point) => `- ${point}`),
    ].join("\n"),
  );

  const text = [
    `# ${profile.name}`,
    `> ${profile.title}. ${profile.lede}`,
    profile.summary,
    [
      "## Contact",
      `- Website: [${contact.site.replace("https://", "")}](${contact.site})`,
      `- Email: [${contact.email}](mailto:${contact.email})`,
      `- Phone and WhatsApp: [${contact.phone.label}](${contact.phone.whatsapp})`,
      `- LinkedIn: [ameermuaviya](${contact.linkedin})`,
      `- GitHub: [AmeerMuaviya](${contact.github})`,
      `- CV: [ameer-muaviya-cv.pdf](${contact.site}${contact.cv})`,
      `- Location: ${profile.location}`,
      `- Availability: ${profile.availability.join(", ")}`,
    ].join("\n"),
    ["## Experience", `${job.role}, ${job.company}, ${job.place}, ${job.period}`, job.about, role, delivery].join("\n\n"),
    ["## Projects", ...entries].join("\n\n"),
    ["## Skills", ...skills.map((skill) => `- ${skill.group}: ${skill.items}`)].join("\n"),
    ["## Education", `${education.degree}, ${education.school}. ${education.status}`].join("\n"),
    ["## Languages", languages].join("\n"),
    ["## Outside work", outsideWork.text].join("\n"),
  ].join("\n\n");

  return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
