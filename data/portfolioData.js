export const portfolioData = {
  profile: {
    name: "Ameer Muaviya",
    headline: "Full Stack Software Engineer",
    currentRole: "Full Stack Developer at devgiant",
    location: "Lahore, Pakistan",
    email: "ranamuaviya127@gmail.com",
    summary:
      "Full Stack Software Engineer with 2+ years of professional experience delivering production-grade systems. I work across backend architecture and frontend delivery, with a strong track record of shipping complex products on time in startup environments.",
    cvPath: "/AmeerMuaviya.pdf",
  },
  highlights: [
    "Professional experience from April 2024 to present",
    "All listed platforms delivered as part of devgiant work",
    "Hands-on delivery in Shopify GraphQL and WhatsApp Business API ecosystems",
  ],
  aboutFacts: [
    { label: "Location", value: "Lahore, Pakistan" },
    {
      label: "Current Role",
      value: "Full Stack Developer at devgiant (Apr 2024 - Present)",
    },
    {
      label: "Current Degree",
      value: "BS Computer Science at a GCUF affiliated college",
    },
    {
      label: "Previous Degree",
      value: "ICS from Shalimar College Lahore",
    },
    {
      label: "Work Context",
      value: "All key projects listed here were delivered through devgiant",
    },
  ],
  experience: [
    {
      role: "Full Stack Developer",
      organization: "devgiant",
      linkedIn: "https://www.linkedin.com/company/devgiant/",
      period: "Apr 2024 - Present",
      summary:
        "High-level full-stack development focused on scaling existing systems and building complex, automated workflows. Contributions shifted from maintaining core architectures to engineering specialized modules that solve specific business logic problems.",
      projects: [
        {
          name: "WhatsApp Automation Platform",
          stack: ["Node.js", "EJS", "MongoDB"],
          points: [
            "Engineered an automation system currently utilized by 70 active agencies.",
            "Platform handles automated messaging workflows, bridging agency operations with client communication.",
            "Responsible for system reliability across dozens of unique agency environments.",
          ],
        },
        {
          name: "Propverse — Real Estate Platform",
          stack: ["Fabric.js", "JavaScript", "Node.js"],
          points: [
            "Moved the platform from static JSON-based systems to a dynamic calculation engine for social media brochures.",
            "Built a custom PDF generation tool using Fabric.js for browser-based real estate brochure creation.",
            "Focused on high-value maintenance and feature additions to ensure platform stability while evolving.",
          ],
        },
        {
          name: "Multi-Module Enterprise Suite",
          stack: ["SSO", "i18n", "Angular", "Node.js"],
          points: [
            "Contributed to an interlinked ecosystem of five modules: Service, Expense, Inventory, Statements, and Admin.",
            "Held primary stake in the Services module, managing maintenance requests and service contracts.",
            "Suite built with Single Sign-On (SSO) and multi-language support (i18n) at the architectural level.",
          ],
        },
      ],
      skills: [
        {
          title: "MEAN Stack & React Ecosystem",
          points: [
            "Solidified expertise in MongoDB, Express.js, Angular, Node.js, and React.",
            "Transitioned from basic CRUD operations to complex state management and real-time backend logic.",
          ],
        },
        {
          title: "Shopify & GraphQL Integration",
          points: [
            "Mastered the Shopify GraphQL API for efficient data fetching beyond standard REST limitations.",
            "Implemented complex discount rules, variant logic, and SKU mappings.",
            "Handled large-scale data migrations using Shopify's Bulk GraphQL capabilities.",
          ],
        },
        {
          title: "Third-Party Integrations & APIs",
          points: [
            "WhatsApp APIs: Automated messaging at scale across multi-agency environments.",
            "Fabric.js: Complex canvas-based manipulations and browser-side PDF rendering.",
            "Financial Gateways: Experience with Raast, NayaPay, and JazzCash for inter-bank fund management.",
          ],
        },
      ],
      methodology: [
        "Pioneered an AI-driven development workflow to increase precision and meet tight deadlines without sacrificing code quality.",
        "Moved into a role involving technical recommendations — drafting architectural strategies and communicating directly with stakeholders.",
      ],
    },
  ],
  capabilities: [
    {
      title: "Frontend Development and UI",
      summary:
        "Designing maintainable interfaces and interactive product experiences for production web applications.",
      points: [
        "Languages: JavaScript, TypeScript",
        "Frameworks: Angular, React, Next.js (SSR)",
        "State Management: Redux, Zustand",
        "Real-Time Features: WebSockets, Web Push Notifications",
        "UI and Libraries: Bootstrap, Tailwind, Fabric.js, EJS",
        "Editors and Tools: TinyMCE, CKEditor",
      ],
    },
    {
      title: "Backend and API Development",
      summary:
        "Building service-oriented backend systems with strong API design, scalability, and maintainability practices.",
      points: [
        "Environment and Frameworks: Node.js, Express.js, TypeScript",
        "API Protocols: RESTful APIs, GraphQL",
        "Architecture: Microservices, centralized multi-domain routing, custom middleware",
        "Enterprise Logic: State-machine workflows, Single Sign-On (SSO), Role-Based Access Control (RBAC), rate limiting",
      ],
    },
    {
      title: "Enterprise and Third-Party Integrations",
      summary:
        "Integrating business-critical external systems with resilient data flow and automation-focused implementation.",
      points: [
        "E-Commerce APIs: Shopify Admin API and GraphQL API",
        "Communication APIs: WhatsApp Business API",
        "Property Syndication: Real estate portals including JamesEdition and Immo Africa",
        "Data Pipelines: Custom synchronization feeds and scheduled data movement",
      ],
    },
    {
      title: "Database and System Architecture",
      summary:
        "Planning and implementing scalable data architecture for multi-tenant, multi-domain enterprise products.",
      points: [
        "Databases: MongoDB",
        "System Design: Centralized multi-domain architecture with multi-tenant data segregation",
        "Identity and Access: SSO and RBAC",
        "Globalization: Localization (i18n)",
      ],
    },
  ],
  services: [
    {
      title: "Full Stack Product Development",
      description:
        "From architecture to deployment, I build maintainable web products with clear API boundaries and responsive frontends.",
    },
    {
      title: "Shopify GraphQL Engineering",
      description:
        "I implement Shopify data workflows for products, variants, discounts, and metafields with robust mapping strategies.",
    },
    {
      title: "Automation and Internal Tools",
      description:
        "I design task-focused platforms and admin workflows that reduce manual overhead and improve operational speed.",
    },
  ],
  education: [
    {
      title: "Bachelor of Science in Computer Science",
      institution: "GCUF affiliated college",
      period: "Jan 2024 - Present",
      details: "Current degree program.",
    },
    {
      title: "Intermediate of Computer Science (ICS)",
      institution: "Shalimar College Lahore",
      period: "Completed",
      details: "Completed intermediate education in computer science.",
    },
  ],
  projects: [
    {
      id: "project1",
      title: "Driving School Management System",
      shortDescription:
        "Developed a full-stack web application to digitize student scheduling, instructor tracking, and daily administrative workflows.",
      context: "Implemented during devgiant delivery work",
      details: [
        "Structured operations to reduce manual scheduling overhead and improve instructor coordination.",
        "Built workflows that support day-to-day academic and administrative handling in one platform.",
      ],
    },
    {
      id: "project2",
      title: "Custom Shopify Application",
      shortDescription:
        "Engineered a GraphQL-powered app for automated bulk CSV imports, SKU mappings, and dynamic discount logic.",
      context: "Implemented during devgiant delivery work",
      details: [
        "Handled high-volume catalog data operations using Shopify GraphQL workflows.",
        "Designed reliable mapping logic to reduce SKU and variant management errors.",
      ],
    },
    {
      id: "project3",
      title: "High-Volume Platform Automation",
      shortDescription:
        "Deployed a scalable WhatsApp Business API microservice to automate marketing and communication for 70 active real-estate agencies.",
      context: "Implemented during devgiant delivery work",
      details: [
        "Reduced operational overhead by centralizing communication automation.",
        "Maintained reliability under sustained high-message-volume scenarios.",
      ],
    },
    {
      id: "project4",
      title: "Global Data Syndication",
      shortDescription:
        "Built automated pipelines to synchronize property inventory with international portals.",
      context: "Implemented during devgiant delivery work",
      details: [
        "Improved cross-platform listing consistency and reduced data drift.",
        "Implemented pipeline patterns suitable for recurring synchronization at scale.",
      ],
    },
  ],
  contact: {
    whatsapp: {
      label: "+92 301-9071369",
      href: "https://wa.me/+923019071369",
    },
    linkedin: {
      label: "linkedin.com/in/ameermuaviya",
      href: "https://www.linkedin.com/in/ameermuaviya/",
    },
    email: {
      label: "ranamuaviya127@gmail.com",
      href: "mailto:ranamuaviya127@gmail.com",
    },
  },
};
