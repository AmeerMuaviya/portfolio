// Every fact on the site comes from here.

export const profile = {
  name: "Ameer Muaviya",
  title: "Full Stack Software Engineer",
  focus: ["Node.js", "TypeScript", "Angular/React", "Multi-tenant SaaS"],
  location: "Lahore, Pakistan",
  availability: ["Open to remote", "Available full-time"],
  lede: "Full stack engineer who builds web platforms end to end: the product, its integrations and the servers it runs on.",
  /** The search result title and snippet. Names the role and the city, which people search for. */
  searchTitle: "Full Stack Engineer in Lahore, Pakistan",
  searchDescription:
    "Full stack engineer in Lahore building web platforms end to end: the product, its integrations and the servers it runs on.",
  summary:
    "In 2.5 years, built three commercial platforms from scratch: an e-signature SaaS, a legal-tech platform for conveyancing firms, and a platform that runs 50+ real estate agency websites. Experienced in complex integrations across international real estate portals, WhatsApp Business, Shopify, Microsoft, Google, payments and AI.",
} as const;

export const contact = {
  email: "hello@ameermuaviya.me",
  phone: { label: "+92 301 9071369", tel: "tel:+923019071369", whatsapp: "https://wa.me/923019071369" },
  linkedin: "https://www.linkedin.com/in/ameermuaviya/",
  github: "https://github.com/AmeerMuaviya",
  site: "https://ameermuaviya.me",
  cv: "/ameer-muaviya-cv.pdf",
} as const;

export const job = {
  role: "Full Stack Software Engineer",
  company: "DevGiant",
  place: "Lahore",
  period: "May 2024 – Present",
  about:
    "Software company building SaaS products for real estate agencies and conveyancing firms in South Africa, plus custom platforms for enterprise and e-commerce clients.",
} as const;

export type Project = {
  slug: string;
  name: string;
  kind: string;
  stack?: readonly string[];
  points: readonly string[];
  /** The project's own website. */
  site?: string;
  /** Public source code. Leave out until the project is public. */
  repo?: string;
};

export const platforms: readonly Project[] = [
  {
    slug: "signverse",
    name: "Signverse",
    kind: "an e-signature SaaS",
    stack: ["Next.js", "Node.js", "MongoDB"],
    points: [
      "As sole engineer, built and launched a paid e-signature SaaS with tamper-evident document signing, subscription billing through Payfast and a partner API connected to the Propverse CRM.",
    ],
  },
  {
    slug: "dealverse",
    name: "Dealverse",
    kind: "a legal-tech platform for conveyancing firms",
    stack: ["Angular", "Node.js", "MongoDB"],
    points: [
      "As sole engineer, built and launched a conveyancing platform that runs property transfers for law firms from instruction to registration, with WhatsApp, Google Calendar and Outlook integrations, a partner API, and an AI reporting engine that turns a plain-language request into a scheduled customer report.",
    ],
  },
  {
    slug: "agency-website-platform",
    name: "Agency Website Platform",
    kind: "a platform that runs 50+ real estate agency websites",
    points: [
      "Built a platform that runs 50+ agency and branch websites and 10,000+ live listings from a single server, cutting hosting overhead.",
      "It syncs securely with the CRM, blocks bot traffic, and offers an API for agencies that run their own sites.",
    ],
  },
];

export const moreWork: readonly Project[] = [
  {
    slug: "propverse",
    name: "Propverse",
    kind: "CRM for South African real estate agencies (core engineer)",
    points: [
      "Built automated WhatsApp marketing campaigns, now used by 70 agencies.",
      "Expanded listing syndication to three new international real estate portals, each with its own feed format and delivery method.",
      "Shipped new product modules and kept the production platform stable for agencies that use it daily.",
    ],
  },
  {
    slug: "enterprise-service-management",
    name: "Enterprise Service Management Suite",
    kind: "five-application platform for a corporate client",
    points: [
      "Built the Service Management application end to end, covering service request handling, asset and job management, engineer management, SLA tracking, and multi-region, multi-language operations.",
      "Delivered the SAP integration that synchronizes client records into the platform.",
      "Extended the Admin, Expense, Statements and Inventory applications with new features.",
    ],
  },
  {
    slug: "shopify-catalog-automation",
    name: "Shopify Catalog Automation",
    kind: "multi-store integration platform",
    points: [
      "Built a multi-store integration platform that automatically keeps products, prices and stock in sync with Shopify from the client's own inventory and pricing files, covering 350,000+ products across 5 live stores.",
      "Engineered the sync pipeline for reliability at high volume, with queued parallel processing, strict rate-limit control and thorough error handling, so every product, price and stock change reaches Shopify accurately and none is lost.",
    ],
  },
  {
    slug: "internal-erp",
    name: "Internal ERP",
    kind: "the company's operations platform",
    points: [
      "Building the company's operations platform covering sales, projects, invoicing, payroll, assets and HR.",
    ],
  },
];

export const role =
  "Second in the engineering team after the lead engineer: the main developer on every product the company builds.";

export const delivery =
  "Also set up automated QA and production release pipelines across the company's products, and deploy and maintain 10+ production and QA servers.";

// The repository and the npm packages are not public yet. Add repo once they are.
export const pagestencil: Project = {
  slug: "pagestencil",
  name: "PageStencil",
  kind: "open-source document designer and PDF engine",
  site: "https://pagestencil.com",
  stack: ["TypeScript", "React", "Node.js", "Playwright", "Docker"],
  points: [
    "Created an embeddable designer that turns HTML templates and JSON data into print-ready PDFs. It works in React, Vue, Angular, Svelte and plain JavaScript.",
    "Designed a safe template language and a pagination engine shared by the editor and the server renderer, so page breaks in the preview match the final PDF.",
    "Built a stress test that fills a template with difficult data and reports what overflows, overlaps or gets cut off before it is published.",
    "Opened it to AI: an assistant inside the editor, and an MCP server that lets AI agents design, check and render templates.",
  ],
};

export const skills = [
  { group: "Backend", items: "Node.js, Express, TypeScript, REST, GraphQL, OpenAPI/Swagger, microservices" },
  { group: "Frontend", items: "Angular, React, Next.js, Redux, Tailwind" },
  { group: "Data and architecture", items: "MongoDB, multi-tenant architecture, SSO, OAuth 2.0" },
  {
    group: "Cloud and infrastructure",
    items: "AWS (S3), Cloudflare, Vercel, Linux (DigitalOcean), Nginx, CI/CD with GitHub Actions",
  },
  {
    group: "Integrations",
    items:
      "WhatsApp Business API, Shopify Admin GraphQL, Google Calendar, Microsoft Graph/Outlook, Payfast, Gemini API, international real estate portals",
  },
  { group: "Security", items: "Web application security testing (independent bug bounty research)" },
] as const;

export const education = {
  degree: "BS Computer Science",
  school: "RISE College, Lahore (affiliated with GC University Faisalabad)",
  status: "In progress, expected 2028",
} as const;

export const languages = "English (professional), Urdu (native), Punjabi (fluent), Turkish (conversational)";

export const outsideWork = {
  text: "Usually at the gym, reading psychology books or listening to music. I learned Turkish because watching Turkish series meant one eye on the subtitles and one on the actors, and that felt like a problem worth solving. And yes, the long hair is on purpose.",
  words: ["Gym", "Psychology books", "Music", "Turkish series", "Long hair"],
} as const;
