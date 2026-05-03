import { portfolioData } from "@/data/portfolioData";
import { FolderIcon } from "@/components/AppIcons";

const ProjectOnePage = () => {
  const project = portfolioData.projects.find((item) => item.id === "project1");

  if (!project) {
    return null;
  }

  return (
    <section className="section-shell section-block">
      <div className="section-header">
        <p className="eyebrow">Project Detail</p>
        <h1 className="title-with-icon">
          <FolderIcon />
          {project.title}
        </h1>
      </div>

      <p className="experience-meta">{project.context}</p>
      <p>{project.shortDescription}</p>
      <ul className="capability-list">
        {project.details.map((detail) => (
          <li key={detail}>{detail}</li>
        ))}
      </ul>
    </section>
  );
};

export default ProjectOnePage;
