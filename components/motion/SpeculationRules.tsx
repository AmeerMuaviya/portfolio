const projectRules = {
  prerender: [
    {
      where: {
        and: [
          { href_matches: "/projects/*" },
          { not: { selector_matches: "[target=_blank], [download]" } },
        ],
      },
      eagerness: "moderate",
    },
  ],
};

const homeRules = {
  prefetch: [
    {
      where: {
        and: [
          { href_matches: "/" },
          { not: { selector_matches: "[target=_blank], [download]" } },
        ],
      },
      eagerness: "moderate",
    },
  ],
};

export function SpeculationRules({ scope = "projects" }: { scope?: "projects" | "home" }) {
  const rules = scope === "home" ? homeRules : projectRules;
  return <script type="speculationrules" dangerouslySetInnerHTML={{ __html: JSON.stringify(rules) }} />;
}
