import { contact, education, job, profile, skills } from "@/content/cv";
import { projects } from "@/content/projects";

const person = `${contact.site}/#person`;

// The same facts as the page, in the form search engines and other scanners read directly.
const data = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage",
      "@id": `${contact.site}/`,
      url: `${contact.site}/`,
      name: `${profile.name}, ${profile.title}`,
      description: profile.lede,
      inLanguage: "en",
      mainEntity: { "@id": person },
      hasPart: projects.map((project) => ({
        "@type": "CreativeWork",
        "@id": `${contact.site}/projects/${project.slug}`,
        url: `${contact.site}/projects/${project.slug}`,
        name: project.name,
        abstract: project.kind,
        description: project.points.join(" "),
        sameAs: project.site,
        keywords: project.stack?.join(", "),
        contributor: { "@id": person },
      })),
    },
    {
      "@type": "Person",
      "@id": person,
      name: profile.name,
      url: `${contact.site}/`,
      image: `${contact.site}/opengraph-image.jpg`,
      jobTitle: profile.title,
      description: profile.summary,
      email: `mailto:${contact.email}`,
      telephone: contact.phone.label,
      address: { "@type": "PostalAddress", addressLocality: "Lahore", addressCountry: "PK" },
      worksFor: { "@type": "Organization", name: job.company, description: job.about },
      affiliation: { "@type": "CollegeOrUniversity", name: education.school },
      knowsAbout: skills.flatMap((skill) => skill.items.split(", ")),
      knowsLanguage: ["English", "Urdu", "Punjabi", "Turkish"],
      sameAs: [contact.linkedin, contact.github],
    },
  ],
};

export function StructuredData() {
  return (
    <script
      type="application/ld+json"
      // "<" is escaped so no text can ever close the script tag early.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
