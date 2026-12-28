// A project's page, facts first: what was built, on the first screen, then the full story.
//
// What Ameer built comes only from cv.ts and from his own account of the work
// (17 December 2026). The background (how a South African property transfer works, what
// Shopify's API limits are, what the WhatsApp Business rules are) is public knowledge,
// researched on 17 December 2026, and claims nothing about his work beyond that.

import type { IconName } from "@/components/icons/Icon";

export type Detail = {
  /** The search result for this page: what people type when they look for this work. */
  seo: { title: string; description: string };
  /** One line under the name that sells the project. */
  pitch: string;
  /** Short facts beside the title: [what, value]. */
  facts: readonly (readonly [string, string])[];
  /** The tools used, shown in the Stack row; when present it replaces `project.stack`. */
  stack?: readonly string[];
  /** Where it runs and how it ships, shown in the Infrastructure row under Stack. */
  infra?: readonly string[];
  /** Everything that was built, grouped. */
  built: readonly { group: string; icon: IconName; items: readonly string[] }[];
  /** The full story: the problem, the world it lives in, and how it was solved.
   *  Mark an important line with **two asterisks** and a defined term with __underscores__. */
  story: readonly { heading: string; body: readonly string[]; steps?: readonly string[] }[];
  /** The one drawing that explains what words can't, and its heading. */
  figure?: { key: string; heading: string; body: string };
  /** Where the home page's interactive drawing goes, with its heading. */
  demo?: { heading: string; body: string };
  /** The close: what this work means for someone hiring. */
  close: { heading: string; body: string; offers: readonly string[] };
};

export const details: Record<string, Detail> = {
  signverse: {
    seo: {
      title: "Signverse: a tamper-evident e-signature platform for South Africa",
      description:
        "How I built Signverse as sole engineer: signing fields placed anywhere, email one-time codes, locked fields per signer, sealed documents that fail verification if one comma changes, and Payfast subscriptions.",
    },
    pitch:
      "An e-signature product for documents that may end up in front of lawyers. Every signature can be proven, and every change after signing shows.",
    facts: [
      ["Role", "Sole engineer"],
      ["Status", "Live, paid product"],
      ["Built at", "DevGiant"],
    ],
    built: [
      {
        group: "Preparing a document",
        icon: "document",
        items: [
          "Place signing fields anywhere on a document",
          "Give every field to one signer, so the document knows who signs what",
        ],
      },
      {
        group: "Signing",
        icon: "pen",
        items: [
          "A personal signing link for each signer, sent by email",
          "Every signer confirms their email with a one-time code before signing",
          "A signer can fill only their own fields, never anyone else's",
        ],
      },
      {
        group: "Proof",
        icon: "padlock",
        items: [
          "Signed documents are sealed and tamper-evident",
          "Change anything afterwards, even one comma, and verification fails",
          "Verification links in the emails",
          "A public page where anyone can verify a document",
        ],
      },
      {
        group: "The business",
        icon: "plug",
        items: [
          "Paid subscriptions, billed through Payfast",
          "A partner API connected to the Propverse CRM, so agencies send documents for signing from the system they already use",
        ],
      },
    ],
    story: [
      {
        heading: "A signature is only worth what you can prove",
        body: [
          "South African law has recognised electronic signatures since the Electronic Communications and Transactions Act of 2002. Recognising a signature and proving one are different things, though.",
          "When a signed agreement is disputed, three questions decide it: **who signed, was it really them, and is this the document they signed**. Signverse is built so that every one of those has an answer on record.",
        ],
      },
      {
        heading: "Only the right person signs",
        body: [
          "A link on its own proves nothing, because emails get forwarded. Before signing, **each signer confirms a one-time code sent to their own inbox**.",
          "Every field on the document belongs to one signer, and **a signer can fill only their own**. Nobody can change another person's part, so the system doesn't rely on good manners.",
        ],
      },
      {
        heading: "Sealed, and checkable by anyone",
        body: [
          "When signing is done, the document is sealed. **Change anything afterwards, even one comma, and it no longer verifies.**",
          "Checking takes no special software. Every email carries a verification link, and **a public page verifies any document**, so the other side of a deal can check it themselves.",
        ],
      },
      {
        heading: "Built to be sold",
        body: [
          "Signverse is a paid product, with subscriptions billed through Payfast. A partner API connects it to the Propverse CRM, so estate agencies send documents for signing from the system they already work in.",
          "**I designed, built and launched it as the only engineer on it.**",
        ],
      },
    ],
    figure: {
      key: "signverse-tamper",
      heading: "Change one comma, and it fails",
      body: "A signed document is sealed. If anything changes afterwards, even a single comma, verification fails and shows that it was changed.",
    },
    demo: {
      heading: "Try it yourself",
      body: "Sign below, then change the wording of the agreement and watch the seal break.",
    },
    close: {
      heading: "Need documents people can trust?",
      body: "If your product handles agreements, approvals or anything else that may end up in a dispute, I've built the whole chain, from the first field to the public proof.",
      offers: [
        "E-signature and approval flows",
        "Identity checks with one-time codes",
        "Tamper-evident records and public verification",
        "Subscription billing with Payfast",
        "Partner APIs for other products to build on",
      ],
    },
  },

  dealverse: {
    seo: {
      title: "Dealverse: conveyancing software with LexisNexis and Deeds Office integration",
      description:
        "Dealverse carries a South African property transfer from instruction to registration: matters, milestones with cascading dates, WhatsApp updates, and a LexisNexis gateway integration to the Deeds Office.",
    },
    pitch: "Software for the lawyers who carry a South African property sale to the Deeds Office, and back.",
    facts: [
      ["Role", "Sole engineer"],
      ["Status", "Launched"],
      ["For", "Conveyancing law firms"],
      ["Built at", "DevGiant"],
    ],
    infra: ["Linux", "Windows Server", "Nginx", "CI/CD pipelines"],
    built: [
      {
        group: "Registration",
        icon: "key",
        items: [
          "LexisNexis gateway integration that takes deals to the Deeds Office",
          "The Deeds Office's approval comes straight back into Dealverse",
          "Finance records the payment, and the deal closes",
        ],
      },
      {
        group: "Matters and milestones",
        icon: "pages",
        items: [
          "One workspace per property transfer: parties, documents, milestones and tasks together",
          "Reusable checklists set up every matter's milestones",
          "Due dates cascade: when one step moves, every later date moves with it",
          "Modules for legal matters as well as transfers",
        ],
      },
      {
        group: "Keeping everyone informed",
        icon: "whatsapp",
        items: [
          "Clients hear about finished milestones on WhatsApp",
          "Signings and lodgements appear in Google Calendar or Outlook",
        ],
      },
      {
        group: "Data and partners",
        icon: "plug",
        items: [
          "A partner API lets agencies send their deals straight in",
          "An AI reporting engine turns a plain-language request into a scheduled customer report",
        ],
      },
    ],
    story: [
      {
        heading: "In South Africa, yes is only the beginning",
        body: [
          "When a buyer and seller sign an offer, the house hasn't changed hands. **Ownership passes only when the transfer is registered at the Deeds Office**, and getting there is the job of a __conveyancer__: a lawyer who specialises in property transfers.",
          "Between the offer and registration, a transfer usually goes through steps like these:",
        ],
        steps: [
          "The seller's conveyancer is instructed and opens the matter",
          "Both parties sign the transfer documents and pass their __FICA__ checks, the identity checks South African law requires",
          "The buyer's bank approves the __bond__, the home loan, and issues guarantees for the price",
          "The municipality issues a __rates clearance certificate__, proof the property's municipal bills are paid",
          "SARS issues the __transfer duty__ receipt, proof the tax on the purchase is paid",
          "The transfer, the old bond's cancellation and the new bond are lodged at the Deeds Office together",
          "Deeds Office examiners check the deeds, and the transfer is registered",
        ],
      },
      {
        heading: "Why it needed a platform of its own",
        body: [
          "A single transfer involves the buyer, the seller, the agents, the banks, often three firms of attorneys, the municipality and SARS. **Every one of them waits on someone else.**",
          "Propverse, the CRM estate agencies use, had one module for deals. Dealverse grows that module into **a whole platform for law firms**, with modules for legal matters as well as transfers, and milestones that follow every matter from instruction to close.",
        ],
      },
      {
        heading: "The LexisNexis integration",
        body: [
          "LexisNexis is one of the main software providers for conveyancers in South Africa. Its __gateway__ is the secure link between law firms' systems and the rest of the conveyancing world, and LexisNexis says it serves **more than 2,000 attorneys**. **I integrated Dealverse with the LexisNexis gateway, so a deal goes from Dealverse to the Deeds Office.**",
          "The gateway runs on Windows, so the integration has its own Windows environment beside Dealverse's servers. When the Deeds Office approves the registration, **the status comes straight back into Dealverse**. Finance records the payment, and the deal closes. Nobody has to chase the Deeds Office for news, or retype the result into another system.",
        ],
      },
      {
        heading: "Dates that look after themselves",
        body: [
          "Every matter's milestones come from reusable checklists. When one step runs late, **every date after it moves too**, so the plan stays true.",
          "Signings and lodgements appear in Google Calendar or Outlook, and clients hear about finished milestones on WhatsApp, so nobody has to phone the firm to ask how far things are.",
        ],
      },
      {
        heading: "Reports in plain words",
        body: [
          "Nobody builds a report by hand. A user describes it in an ordinary sentence, and **the AI reporting engine turns it into a customer report that goes out on a schedule**.",
          "A partner API lets estate agencies send their deals straight in, so a sale agreed in the agency's CRM arrives at the law firm without being typed twice.",
        ],
      },
    ],
    figure: {
      key: "dealverse-deeds",
      heading: "Straight to the Deeds Office",
      body: "Through the LexisNexis gateway, a deal goes from Dealverse to the Deeds Office, the government office that registers property transfers. Its approval comes straight back, finance records the payment, and the deal closes.",
    },
    demo: {
      heading: "The deal, in one picture",
      body: "The papers of a property transfer change hands until the deal is registered.",
    },
    close: {
      heading: "Building for law, finance or government?",
      body: "Regulated work has many parties, strict steps and systems you don't control. I built Dealverse alone, from the first matter to the link with the Deeds Office.",
      offers: [
        "Workflow platforms with milestones and cascading deadlines",
        "Integrations with legal, banking and government systems",
        "WhatsApp, Google Calendar and Outlook notifications",
        "AI features that turn plain language into real reports",
        "Partner APIs between products",
      ],
    },
  },

  "agency-website-platform": {
    seo: {
      title: "Multi-tenant real estate website platform: 50+ agency sites on one server",
      description:
        "One Node.js platform runs 50+ branded estate agency websites with custom domains, automatic SSL, live CRM sync, suburb SEO pages and bot blocking.",
    },
    pitch:
      "One app runs more than 50 branded estate agency websites. A new agency needs a settings record, a template and a domain, not new code.",
    facts: [
      ["Role", "Sole engineer"],
      ["Websites", "50+ agencies and branches"],
      ["Listings", "10,000+ live"],
      ["Runs on", "One server"],
      ["Built at", "DevGiant"],
    ],
    stack: ["Node.js", "Express", "MongoDB"],
    infra: ["Linux (DigitalOcean)", "DigitalOcean Spaces", "Nginx", "PM2", "Let's Encrypt", "GitLab CI"],
    built: [
      {
        group: "Every agency, one app",
        icon: "browser",
        items: [
          "About 50 branded agency and branch websites, served by one app on one server",
          "Each agency has its own templates, colours, logo, fonts and pages",
          "A new agency needs a settings record, a template and a domain, with no new code",
        ],
      },
      {
        group: "Domains and SSL",
        icon: "globe",
        items: [
          "Custom domains, more than one per site when needed",
          "SSL certificates requested, installed and removed from the admin panel",
          "A background queue runs them one at a time and retries failures up to 3 times",
        ],
      },
      {
        group: "Listings in, leads out",
        icon: "house",
        items: [
          "Every change in the CRM is pushed to the website as it happens",
          "A queue saved to disk picks changes up every 5 seconds, so a restart loses nothing",
          "Enquiries, sell-my-property forms and alert sign-ups go back to the CRM as leads",
          "Listing and news view counts go back to the CRM twice a day",
        ],
      },
      {
        group: "For home buyers",
        icon: "pin",
        items: [
          "Property search with filters, sorting and paging",
          "A page for every property, agent and news story",
          "A bond calculator and property email alerts",
        ],
      },
      {
        group: "Found on search",
        icon: "pages",
        items: [
          "Its own sitemap and robots.txt for every site",
          "A landing page for every suburb with listings, like \u201cProperty for sale in [suburb]\u201d",
          "An llms.txt file to guide AI crawlers",
        ],
      },
      {
        group: "Protection",
        icon: "padlock",
        items: [
          "Attack scans blocked before they reach any site",
          "Block patterns learned from real failed requests, and updated without a redeploy",
          "Search engines and monitors still served, but kept out of visitor stats",
        ],
      },
      {
        group: "For developers",
        icon: "plug",
        items: [
          "A headless mode that returns any page as data, for an agency's own front end",
          "A versioned API for every site, with its own key",
          "API documentation published by the platform itself",
        ],
      },
      {
        group: "Running it",
        icon: "gear",
        items: [
          "An admin panel to create, pause and sync sites, and manage domains",
          "The sync queue in view, with retry, cancel and priority controls",
          "A built-in analytics dashboard, error tracking and central logging",
        ],
      },
    ],
    story: [
      {
        heading: "Every agency wants its own website",
        body: [
          "An estate agency's website is its shop window. Every agency, and often every branch, wants its own, at its own address, in its own colours, showing its own listings.",
          "Build them one at a time and you get a server for every site to pay for, a copy of every site to update, and that many places for things to break.",
        ],
      },
      {
        heading: "One app, fifty brands",
        body: [
          "Instead, **one app serves every agency**. When a visitor arrives, the platform matches the address to an agency, by its domain first and then by its short name, and serves that agency's templates, colours, logo and pages.",
          "Each site's agents, listings and news come from that agency's own CRM account. **Adding an agency needs no new code**: a settings record, a template folder and a domain. A fix or a new feature reaches every agency at once.",
        ],
      },
      {
        heading: "Domains and certificates, from a button",
        body: [
          "Every agency wants its own domain, and every domain needs an __SSL certificate__, the padlock in the browser that proves the site is who it says it is.",
          "Staff add a domain in the admin panel, and **the platform requests, installs and removes certificates by itself**, through Let's Encrypt. Domain names are checked before any server command runs, server reloads happen one at a time so two jobs can't clash, and a failed job retries up to 3 times.",
        ],
      },
      {
        heading: "Listings that never get lost",
        body: [
          "Agencies manage their properties in the CRM. The platform keeps every website in step with it:",
        ],
        steps: [
          "An agent changes a listing in the CRM",
          "The CRM pushes the change to the platform straight away",
          "The change waits in a queue that is saved to disk",
          "Within seconds, it's live on the agency's website",
          "A visitor's enquiry goes back to the CRM as a lead",
        ],
      },
      {
        heading: "Built to survive a restart",
        body: [
          "**The queue is saved to disk, so a crash or a restart loses nothing.** Each change retries up to 3 times, a full sync that was interrupted picks up again on startup, and listing photos are copied to the website's own storage.",
          "Calls back to the CRM give up after 20 seconds, so **a slow CRM can never hang a visitor's page**.",
        ],
      },
      {
        heading: "Found on Google, and by AI",
        body: [
          "Every site writes its own sitemap and robots.txt. **Every suburb with listings gets its own landing page**, like \u201cProperty for sale in [suburb]\u201d, each with its own title and a __canonical link__, the tag that tells search engines which address is the real one.",
          "Each site also publishes an __llms.txt__ file, a short guide for AI assistants that read the web. Demo sites stay hidden from search engines, and pages carry a version tag so browsers skip downloading what hasn't changed.",
        ],
      },
      {
        heading: "Built for people, not bots",
        body: [
          "Property sites attract bots that probe for weaknesses and soak up the server's time. **A blocker runs before anything else** and stops known attack scans, such as requests for hidden configuration files.",
          "Clear attacks are blocked on the first hit. Weaker signals need 3 hits from the same address within 10 minutes. **The patterns were learned from real failed requests the sites received**, and staff can update them without a redeploy. Search engines and monitors are still served, but kept out of visitor stats.",
        ],
      },
      {
        heading: "For agencies with their own developers",
        body: [
          "Some agencies already have a website they like. In __headless mode__, the same pages return their data instead of HTML, so the agency's own front end can show it.",
          "Every site also has a versioned API for listings, agents, news, search and enquiries, protected by its own key, with documentation the platform publishes itself.",
        ],
      },
    ],
    figure: {
      key: "agency-one-server",
      heading: "Fifty sites, one server",
      body: "Every agency's site runs from the same platform. A visitor asks for an address, and the server answers with that agency's site.",
    },
    demo: {
      heading: "The platform, in one picture",
      body: "One server, and every agency website it keeps up to date.",
    },
    close: {
      heading: "Running many sites for many clients?",
      body: "One platform that serves every client is cheaper to host and easier to keep healthy than a fleet of separate sites. I built one that runs more than fifty, from the first request to the certificate.",
      offers: [
        "Multi-tenant platforms, each client at their own domain",
        "Automatic SSL for custom domains",
        "Crash-safe sync from a CRM or another system",
        "Technical SEO that scales to every page",
        "Bot protection",
        "Headless modes and public APIs",
      ],
    },
  },

  pagestencil: {
    seo: {
      title: "PageStencil: an open-source document designer and HTML to PDF engine",
      description:
        "PageStencil turns HTML templates and JSON data into print-ready PDFs: an embeddable drag-and-drop editor for React, Vue, Angular and Svelte, a PDF server, automatic page breaks and an MCP server for AI agents.",
    },
    pitch: "Design a document once, feed it data, and get a print-ready PDF for every customer.",
    facts: [
      ["Role", "Creator"],
      ["Status", "Open source (MIT), early version"],
      ["Works in", "React, Vue, Angular, Svelte, plain JavaScript"],
      ["Ships as", "npm packages, Docker image, MCP server"],
    ],
    built: [
      {
        group: "The editor",
        icon: "pencil",
        items: [
          "Text, images, shapes, tables, QR codes, icons and drawings",
          "Templates and blocks for invoices, proposals, letters, resumes and reports",
          "Document themes, undo and redo, and full keyboard access",
        ],
      },
      {
        group: "Writing mode",
        icon: "pen",
        items: [
          "Long texts that continue on new pages by themselves",
          "Headings, lists and tables inside the text",
          "Page numbers, headers and footers on every page",
        ],
      },
      {
        group: "Templates and data",
        icon: "pages",
        items: [
          "Templates are plain HTML, data is plain JSON",
          "Fields inserted by name, without code",
          "A safe template language with loops and conditions",
        ],
      },
      {
        group: "PDF on the server",
        icon: "server",
        items: [
          "A library, a command and an HTTP service",
          "PDF, PNG and HTML output, with selectable text in the PDF",
          "A Docker image with its fonts built in",
        ],
      },
      {
        group: "Checked before it ships",
        icon: "document",
        items: [
          "One pagination engine shared by the editor and the renderer",
          "A stress test with seven kinds of difficult data",
          "Finds text that overflows, overlaps or gets cut off",
        ],
      },
      {
        group: "AI",
        icon: "bubbles",
        items: [
          "An assistant in the editor that changes the document on request",
          "An MCP server, so AI agents design, check and render templates",
        ],
      },
    ],
    story: [
      {
        heading: "Every product ends up making documents",
        body: [
          "Invoices, statements, brochures, certificates, reports. Sooner or later every product has to turn its data into a document someone can print, sign or send.",
          "PageStencil started with a brochure generator whose design library stored every box at a fixed position. Every long title and tall photo was a manual fix.",
        ],
      },
      {
        heading: "Why HTML, not a layout file",
        body: [
          "Browsers already wrap text, keep images in shape and grow boxes with their content. So **a PageStencil template is just a web page**, written in HTML and filled from JSON through a safe template language.",
          "Nobody has to write that HTML. People design in a drag-and-drop editor, or switch to writing mode for a long text. A data field goes in by name, and turning selected text into a field takes no code.",
        ],
      },
      {
        heading: "An editor that fits into any product",
        body: [
          "A company that wants a document editor in its app shouldn't have to change its framework for it. **PageStencil is a React component, and an HTML tag everywhere else**, so it works in Vue, Angular, Svelte and on a plain page without installing React.",
          "The host app decides what people see. Colours, buttons and whole parts of the editor can be changed or switched off, down to a small letter editor that behaves like a form field.",
        ],
      },
      {
        heading: "The hard part is the page break",
        body: ["**Data doesn't know how long a page is.** PageStencil does the splitting:"],
        steps: [
          "A box marked to flow continues onto a new copy of the page when it fills up",
          "Anything marked to repeat, like a table header, comes along to the new page",
          "Page numbers are filled in at the end, like “Page 3 of 7”",
        ],
      },
      {
        heading: "The preview is the PDF",
        body: [
          "The editor and the renderer share one pagination engine, so **what you see while designing is what comes out, page break for page break**.",
          "On a server the renderer runs as a library, a command or an HTTP service. The Docker image has its fonts built in, so it renders without internet access.",
        ],
      },
      {
        heading: "Broken before the customer sees it",
        body: [
          "A template that looks perfect with sample data can fall apart with a real customer's name. So PageStencil has a __stress test__: it fills the template with empty values, very long words, huge numbers, other scripts and lists with one item or many.",
          "Every test is drawn in a real browser. **It reports which element overflows, overlaps or gets cut off, and on which page.**",
        ],
      },
      {
        heading: "For people and for AI",
        body: [
          "Inside the editor, an AI assistant changes the document when you describe what you want.",
          "Outside it, PageStencil ships an __MCP server__, the standard way AI agents use outside tools. An agent designs a template, fills it with sample data, looks at a preview, checks it and renders the PDF.",
        ],
      },
    ],
    figure: {
      key: "pagestencil-pages",
      heading: "One page in, as many pages as it takes",
      body: "You design one page. When a box is too full, the rows that don't fit move to a new copy of the page, the header comes along, and the page numbers are filled in. The data decides how many pages you get.",
    },
    demo: {
      heading: "PageStencil, in one picture",
      body: "The logo is a page with a P cut out of it. Design it once, add the data, and get a document for every customer.",
    },
    close: {
      heading: "Need documents made from data?",
      body: "If your product sends invoices, reports, brochures or certificates, I've built the whole engine for it, from the editor to the PDF.",
      offers: [
        "HTML to PDF rendering on your server",
        "Drag-and-drop editors embedded in your product",
        "Automatic page breaks for long, data-driven documents",
        "MCP servers that let AI agents use your product",
      ],
    },
  },

  propverse: {
    seo: {
      title: "Propverse: WhatsApp campaigns and property portal syndication for a real estate CRM",
      description:
        "As a core engineer on Propverse, a South African real estate CRM, I built WhatsApp campaigns used by 70 agencies and portal syndication to Property24, Private Property and more.",
    },
    pitch: "The CRM South African estate agencies run their business in. I build the parts that bring buyers in and keep every listing live on the portals.",
    facts: [
      ["Role", "Core engineer"],
      ["Product", "CRM for South African estate agencies"],
      ["Reach", "WhatsApp campaigns used by 70 agencies"],
      ["Platform", "14+ connected services"],
      ["Built at", "DevGiant"],
    ],
    stack: ["Angular", "Node.js", "Express", "MongoDB", "WhatsApp Business API"],
    infra: ["Linux (DigitalOcean)", "DigitalOcean Spaces"],
    built: [
      {
        group: "WhatsApp campaigns",
        icon: "whatsapp",
        items: [
          "One-off newsletters, drip sequences, drips triggered by a lead or listing status, and yearly birthday and anniversary messages",
          "Targeting by contact tags, contact types, single contacts or WhatsApp groups, with exclusions",
          "Only Meta-approved templates, personalised for each contact",
          "Every message tracked: sent, delivered, read or failed, with the reason",
        ],
      },
      {
        group: "Portal syndication",
        icon: "globe",
        items: [
          "Three new international real estate portals",
          "Each with its own feed format and delivery method",
          "API pushes, JSON and XML feeds in cloud storage, and XML over FTP",
          "Publishing to Property24, Private Property, MyProperty, ImmoAfrica and JamesEdition",
        ],
      },
      {
        group: "Feeds that never empty",
        icon: "server",
        items: [
          "A queued feed store with a master copy, compressed backups and shrink guards",
          "A health checker that compares live feeds with the database",
        ],
      },
      {
        group: "Portal migrations and errors",
        icon: "plug",
        items: [
          "Private Property moved from its old SOAP service to its REST API, with a live switch back",
          "Property24 rejections turned into plain-English, field-by-field fixes",
        ],
      },
      {
        group: "Insights and approvals",
        icon: "pie",
        items: [
          "Portal performance history and exportable enquiry reports",
          "Manager approval before a listing goes to the portals",
        ],
      },
      {
        group: "Security and quality",
        icon: "padlock",
        items: [
          "Two-factor sign-in and security hardening across the platform",
          "System email switchable between SMTP, SendGrid and Brevo",
          "11 structured QA test suites and automated smoke tests",
        ],
      },
    ],
    story: [
      {
        heading: "Where agencies run their business",
        body: [
          "Propverse is where South African estate agencies keep their listings, leads, marketing and deals, from mandate to registration.",
          "It runs as **more than 14 connected services**, agents work in it all day, and it has to stay stable while new modules keep arriving.",
        ],
      },
      {
        heading: "Marketing on WhatsApp, done properly",
        body: [
          "For many buyers, WhatsApp is where they already talk. But a business can't simply broadcast there. On the official Business API, a message a business starts must use a __template__, wording Meta has reviewed and approved in advance.",
          "I built Propverse's WhatsApp campaigns on that official API. **Only Meta-approved templates can be chosen**, personalised for each contact, and agents run four kinds of campaign:",
        ],
        steps: [
          "One-off newsletters at a chosen date and time",
          "Drip sequences that send a message at each step",
          "Drips that start when a lead or listing changes status",
          "Birthday and anniversary messages every year",
        ],
      },
      {
        heading: "Every message accounted for",
        body: [
          "Meta reports back through __webhooks__, messages its servers send the moment something happens. **Every campaign message is tracked as sent, delivered, read or failed**, with the reason for a failure.",
          "Agents see delivery, read and failure rates for each template. **Today 70 agencies use these campaigns.**",
        ],
      },
      {
        heading: "One listing, many portals",
        body: [
          "A listing sells faster when it's seen on every portal buyers use. The trouble is that no two portals agree: Property24 and Private Property take listings through their APIs, MyProperty and ImmoAfrica read a __feed__, a file of listings the portal collects from cloud storage, and JamesEdition wants XML files over FTP.",
          "I added three new international portals to Propverse's syndication, each with its own format and delivery, so **an agent lists a property once and it reaches all of them**.",
        ],
      },
      {
        heading: "A feed must never come back empty",
        body: [
          "A portal feed is a live file. If it's ever overwritten with an empty or half-written copy, an agency's listings disappear from the portal.",
          "I rebuilt the feed store so that **edits at the same moment, or a network hiccup, can't empty a live feed**. Every file has its own queue, a local master copy and compressed backups, and a shrink guard refuses a feed that suddenly loses most of its listings. A health checker compares the live feeds with the database and flags missing listings or broken office links.",
        ],
      },
      {
        heading: "Moving Private Property without downtime",
        body: [
          "Private Property was moving from __SOAP__, an older style of web service built on XML messages, to a modern REST API. I migrated Propverse to the new API and kept **a live switch back to SOAP**, so if the new API misbehaved, the old one was one click away.",
          "Property24 rejects listings in its own technical language. I built a translator that turns those rejections into **plain-English, field-by-field fixes** for agents, and tells a portal outage apart from a problem the agent can fix.",
        ],
      },
      {
        heading: "Approvals, insights and security",
        body: [
          "Agencies can require **a manager's approval before a listing goes to the portals**, and a listing missing its mandate documents is stopped before it's published. Portal performance history and exportable enquiry reports show what each portal brings in.",
          "I rolled out two-factor sign-in and security hardening across the platform, made system email switchable between SMTP, SendGrid and Brevo, and wrote 11 structured QA test suites with automated smoke tests.",
        ],
      },
    ],
    figure: {
      key: "propverse-portals",
      heading: "One listing, three new portals",
      body: "Every portal wants the listing in its own feed format, delivered its own way. So the same listing is prepared differently for each.",
    },
    demo: {
      heading: "Propverse, in one picture",
      body: "One property through the platform: listed, published on the portals, sent out on WhatsApp, viewed, and sold.",
    },
    close: {
      heading: "Selling through WhatsApp or the portals?",
      body: "I've built marketing that reaches people where they already are, and feeds that keep one listing in front of buyers everywhere, inside a product agencies depend on every day.",
      offers: [
        "WhatsApp Business API campaigns and tracking",
        "Syndication to property portals by API, feed or FTP",
        "Live data that is protected from loss",
        "API migrations without downtime",
        "Two-factor sign-in and security hardening",
        "QA test suites for a live SaaS",
      ],
    },
  },

  "enterprise-service-management": {
    seo: {
      title: "Field service management software with an SLA engine and SAP Business One integration",
      description:
        "I built the service management app of a five-app enterprise suite: service requests, field engineers, a business-hours SLA engine, two-way SAP Business One sync and single sign-on.",
    },
    pitch: "Five connected applications for a corporate client. I built the one at the centre, its link to SAP, and the single sign-on that joins them.",
    facts: [
      ["Client", "A corporate client"],
      ["Scope", "Five connected web apps"],
      ["Role", "Service Management, end to end"],
      ["Built at", "DevGiant"],
    ],
    stack: ["Angular", "Node.js", "Express", "MongoDB", "SAP Business One", "SQL Server"],
    infra: ["AWS (EC2)", "AWS (S3)", "PM2", "CI/CD with GitHub Actions"],
    built: [
      {
        group: "Service requests",
        icon: "gear",
        items: [
          "Requests from the customer portal, from staff, from incoming email, and before scheduled maintenance",
          "Every stage, from triage through waiting for parts, quotes and approvals, to close",
          "In-app, push and email notifications at each change",
        ],
      },
      {
        group: "Jobs and engineers",
        icon: "briefcase",
        items: [
          "On-site and remote jobs with a lead engineer and support",
          "Checklists, time logs, parts, safety checks and customer signatures",
          "Drag-and-drop scheduling on a team calendar",
          "An installable web app for engineers in the field",
        ],
      },
      {
        group: "SLA engine",
        icon: "clock",
        items: [
          "Targets for first response, on-site arrival and resolution",
          "Business hours, working days and time zones",
          "The clock pauses while a job waits for parts",
          "Warnings at 75% and 90% of the time, and escalation on breach",
        ],
      },
      {
        group: "Assets",
        icon: "server",
        items: [
          "Serial and model details, warranty, contracts and a preferred engineer",
          "Components with their replacement history, updated by approved quotes and finished jobs",
        ],
      },
      {
        group: "SAP Business One",
        icon: "plug",
        items: [
          "Two-way: customers, items, warehouses, serials, invoices and payments read in",
          "Goods receipts, inventory postings and counts, and approved expense invoices written back",
          "Each region connected to its own SAP company",
        ],
      },
      {
        group: "Across the suite",
        icon: "key",
        items: [
          "Single sign-on across all five web apps",
          "Incoming email turned into requests or replies, without duplicates",
          "PEPPOL e-invoicing for Statements",
        ],
      },
    ],
    story: [
      {
        heading: "What service management means",
        body: [
          "When a company looks after equipment for its customers, every fault becomes a chain of work, and the clock runs against a __service level agreement__ (SLA): the response and fix times promised in the contract.",
        ],
        steps: [
          "A service request comes in",
          "It becomes a job on the right asset",
          "An engineer is assigned and scheduled",
          "The job is worked on site or remotely",
          "It's tracked against its SLA until it's closed",
        ],
      },
      {
        heading: "Requests from everywhere",
        body: [
          "Customers raise requests in their portal, and staff log phone calls and internal work. **Incoming emails become requests by themselves**: a listener reads the inbox, turns each new email and its attachments into a request, or into a reply on the right one, and never creates the same request twice.",
          "Scheduled maintenance creates its own request 24 hours before the visit, so planned work is in the system before anyone has to remember it.",
        ],
      },
      {
        heading: "A clock that knows business hours",
        body: [
          "An SLA isn't measured in plain hours. **The SLA engine counts only business hours**, using each profile's working days, hours and time zone, with separate targets for first response, on-site arrival and resolution.",
          "**The clock pauses while a job waits for parts**, so the team isn't penalised for a supplier's delay. Warnings go out at 75% and 90% of the time, and on a breach the request is escalated and the team lead alerted. The check runs every minute, and locks make sure **two servers never process the same request twice**.",
        ],
      },
      {
        heading: "Engineers in the field",
        body: [
          "Engineers work from an installable web app, a __PWA__, that runs on a phone or tablet like a native app. It guides them through completing a job: checklists, timers, safety checks, parts used and the customer's signature.",
          "Dispatchers drag jobs onto a team calendar, and every approved quote or finished job updates the asset's components and replacement history by itself.",
        ],
      },
      {
        heading: "Two-way with SAP Business One",
        body: [
          "The client runs SAP Business One, with **a separate SAP company for each region**. I built the integration in both directions: customers, items, warehouses, serial numbers, invoices and payments come in, and goods receipts, inventory postings and counts, and approved expense invoices go back.",
          "Each region keeps its own SAP session, reused while it's active and renewed after 20 idle minutes, and every connection, renewal and sync error is written to the audit log.",
        ],
      },
      {
        heading: "One sign-in, five apps, and e-invoicing",
        body: [
          "Five web apps, one login: **a single sign-on joins them**, with roles from customer and supplier to engineer and admin, and optional two-factor authentication.",
          "For the Statements app I added e-invoicing over __PEPPOL__, the international network businesses use to send invoices to each other electronically: credit notes generated as XML, uploads checked by checksum, duplicates prevented, and failed sends logged so they can be resubmitted. Customer-facing documents and emails go out in the recipient's language.",
        ],
      },
    ],
    figure: {
      key: "esm-request",
      heading: "A service request, start to finish",
      body: "A request comes in, becomes a job, gets an engineer, and is tracked against its SLA, the times agreed with the client, until it's done.",
    },
    demo: {
      heading: "The suite, in one picture",
      body: "Five linked rings, one for each application, with a job passing through them.",
    },
    close: {
      heading: "Running field service on enterprise systems?",
      body: "I built a complete service management application for a corporate client, connected it to SAP Business One in both directions, and joined five apps under one sign-in.",
      offers: [
        "Service request, job and asset management",
        "Business-hours SLA engines with escalation",
        "SAP Business One integrations, both ways",
        "Field engineer web apps",
        "Email-to-ticket automation",
        "Single sign-on and PEPPOL e-invoicing",
      ],
    },
  },

  "shopify-catalog-automation": {
    seo: {
      title: "Shopify catalog automation: 350,000+ products synced across 5 stores",
      description:
        "A Shopify sync for 350,000+ products across 5 stores: FTP feeds, Bulk Operations, per-store Redis queues, cost-budget throttling and changes-only updates that never lose a change.",
    },
    pitch: "Five live Shopify stores, more than 350,000 products, and every price and stock change arrives.",
    facts: [
      ["Products", "350,000+"],
      ["Stores", "5 live Shopify stores"],
      ["Built at", "DevGiant"],
    ],
    stack: ["Node.js", "Express", "MongoDB", "Redis", "BullMQ", "Shopify Admin GraphQL", "React"],
    infra: ["Nginx", "PM2", "Let's Encrypt"],
    built: [
      {
        group: "Feeds in",
        icon: "download",
        items: [
          "CSV, Excel and JSON files for products, prices, categories and filters",
          "Pulled from FTP or SFTP on a schedule, from every 15 minutes to every 24 hours, or uploaded by hand",
          "Processed in strict order: products, then prices, categories and filters",
        ],
      },
      {
        group: "Products",
        icon: "bag",
        items: [
          "Titles, descriptions, images, tags, up to three options and 16+ custom fields",
          "Prices and stock matched by SKU, across every store location",
          "Publishing to the right markets and sales channels",
        ],
      },
      {
        group: "Inside Shopify's limits",
        icon: "server",
        items: [
          "Admin GraphQL and Bulk Operations",
          "The remaining cost budget checked after every call, with a pause before it runs out",
          "The catalog exported once, compared locally, and only changes sent",
        ],
      },
      {
        group: "Queues",
        icon: "gear",
        items: [
          "A Redis queue and worker for every store",
          "Stores sync in parallel, each one job at a time",
          "Big feeds split into 5,000-item jobs, with back-pressure",
        ],
      },
      {
        group: "Nothing lost",
        icon: "padlock",
        items: [
          "Retries with growing waits, and failed jobs retried after a restart",
          "Duplicate creates turned into updates",
          "Promotional tags preserved on every overwrite",
        ],
      },
      {
        group: "Storefront and dashboards",
        icon: "browser",
        items: [
          "Category trees and filters precomputed nightly into the store's theme",
          "A dashboard inside Shopify with live progress and error details",
          "An operations portal for schedules, connection tests and manual imports",
        ],
      },
    ],
    story: [
      {
        heading: "Too many products to update by hand",
        body: [
          "The client keeps inventory and prices in their own CSV, Excel and JSON files. With five stores and more than 350,000 products, nobody can copy those numbers into Shopify by hand, and **a wrong price or a sold-out product left on sale costs real money**.",
          "The platform collects the files from each store's FTP or SFTP folder on a schedule, from every 15 minutes to once a day, and keeps products, prices and stock in sync across every store.",
        ],
      },
      {
        heading: "Shopify's speed limit",
        body: [
          "Shopify doesn't let an app send changes as fast as it likes. Its Admin API works like a __leaky bucket__: every request costs points, the bucket refills at a fixed rate, and **an app that goes over has its requests refused** until there's room again.",
          "At 350,000 products, a simple script either crawls or runs into that limit and starts losing changes.",
        ],
      },
      {
        heading: "Only send what changed",
        body: [
          "For prices and stock, the platform uses __Bulk Operations__, Shopify's way to read or change thousands of records in one background job:",
        ],
        steps: [
          "Export the whole catalog in one bulk job",
          "Compare prices, stock, status and details locally",
          "Send only the records that actually changed, in bulk",
          "If a store refuses a bulk change, fall back to small batches",
        ],
      },
      {
        heading: "Fast, and inside the limit",
        body: [
          "**Every store gets its own queue and its own worker**, so the five stores sync in parallel without competing for the same limit. Each store runs one job at a time, and big feeds are split into 5,000-item jobs that stop queuing while more than 50 are waiting.",
          "**After every call, the importer checks how much of Shopify's budget is left**, pauses before it runs out, and puts throttled items back in the queue.",
        ],
      },
      {
        heading: "Nothing lost, nothing overwritten",
        body: [
          "Jobs retry with longer and longer waits, failed jobs are kept for inspection, and after a restart every store's queue reconnects and retries what failed. **Every change arrives, and none is lost.**",
          "The sync is careful with the client's own work too: a product that already exists is updated instead of created twice, and **promotional tags are never wiped** by an overwrite.",
        ],
      },
      {
        heading: "Filters without slowing the store",
        body: [
          "Shoppers filter by category and attributes. Instead of asking Shopify on every page view, **category trees and filters are computed every night and written straight into the store's theme**, so the storefront has them ready without a single extra API call.",
          "A dashboard inside the Shopify admin shows every run with live progress and error details, and logs are cleared after 30 days.",
        ],
      },
    ],
    figure: {
      key: "shopify-queue",
      heading: "A queue that loses nothing",
      body: "Every change waits in a queue and travels to Shopify in parallel. When something goes wrong, error handling catches it, so every change arrives and none is lost.",
    },
    demo: {
      heading: "The sync, in one picture",
      body: "A wide stream of products passes through one narrow gate and splits between five stores.",
    },
    close: {
      heading: "Running a big Shopify catalog?",
      body: "If you sell thousands of products across one store or several, I've built the sync that keeps them right without anyone copying a number.",
      offers: [
        "Shopify catalog, price and stock sync",
        "Imports from FTP, SFTP, CSV, Excel and JSON",
        "Bulk Operations and changes-only updates",
        "Per-store queues inside Shopify's API limits",
        "Fast storefront filters",
        "Embedded Shopify admin dashboards",
      ],
    },
  },

  "internal-erp": {
    seo: {
      title: "A custom ERP for a software company: CRM, projects, SLA tickets, approvals, assets and HR",
      description:
        "A 36-module ERP a software company runs on, being built: CRM, projects, support tickets with a business-hours SLA engine, approvals, assets, facilities, HR, 2FA and white-labelling.",
    },
    pitch: "The system a software company runs its own business on: 36 modules in one codebase, every department in one place.",
    facts: [
      ["Role", "Sole engineer"],
      ["Status", "Being built"],
      ["Modules", "36"],
      ["For", "DevGiant's own operations"],
    ],
    stack: ["TypeScript", "Angular", "Node.js", "Express", "MongoDB", "Google Calendar", "Microsoft Graph/Outlook"],
    infra: ["Nginx"],
    built: [
      {
        group: "Client side",
        icon: "briefcase",
        items: [
          "Sales pipeline and CRM",
          "Projects",
          "Invoicing",
          "Support tickets logged from email, WhatsApp, phone or meetings",
        ],
      },
      {
        group: "Company side",
        icon: "pie",
        items: [
          "Payroll and HR, with recruitment interviews",
          "IT assets with handovers, and software licences with renewals",
          "Facilities requests, maintenance schedules and office supplies with low-stock alerts",
        ],
      },
      {
        group: "Support with SLAs",
        icon: "clock",
        items: [
          "First response and resolution targets for four priorities",
          "Business hours, company holidays and time zones",
          "The clock pauses while waiting on the client",
          "At-risk warnings and breach alerts to managers",
        ],
      },
      {
        group: "Approvals",
        icon: "document",
        items: [
          "One engine for 9 document types",
          "Amount thresholds in a single reporting currency",
          "Delegation up to 5 steps, and escalation when an approver is away",
        ],
      },
      {
        group: "Security and access",
        icon: "padlock",
        items: [
          "58 permissions, with roles scoped to everyone, a branch, a department or the person's own records",
          "Two-factor sign-in by app or email, with recovery codes",
          "Encrypted secrets and a full audit trail",
        ],
      },
      {
        group: "White label",
        icon: "pages",
        items: [
          "Product name, logos, theme, emails and PDFs branded at runtime",
          "An executive overview of sales, people, delivery, tickets and assets",
        ],
      },
    ],
    story: [
      {
        heading: "The platform the company runs on",
        body: [
          "DevGiant builds SaaS products for real estate agencies and conveyancing firms, and custom platforms for enterprise and e-commerce clients. This is the system it runs its own business on, and **I'm building all of it**.",
          "Sales, projects, invoicing and client support cover the work for clients. Payroll, HR, assets and facilities cover the company itself. With **36 modules in one system**, every department works from the same records.",
        ],
      },
      {
        heading: "A support clock that knows the calendar",
        body: [
          "Client support tickets carry SLA targets for first response and resolution, set per client across four priorities. **The clock counts only business hours**, with working days, company holidays and each team's time zone.",
          "When a ticket waits on the client, **both clocks pause and the deadlines move forward** when it resumes. Every 5 minutes a background job checks what's due: at 75% of the time the assignee is warned, and on a breach the ticket is flagged and managers are told.",
        ],
      },
      {
        heading: "One approvals engine for everything",
        body: [
          "Expenses, purchases and HR documents all need someone's sign-off. Instead of nine separate flows, **one approvals engine handles 9 document types**.",
          "Amounts are converted into one reporting currency before threshold rules apply, approvals follow __delegations__, when someone hands their approvals to a colleague while away, up to 5 steps with loops detected, and when no approver is available the request escalates to a fallback role.",
        ],
      },
      {
        heading: "Access that follows the relationship",
        body: [
          "Permissions are fine-grained: 58 of them, grouped into roles that see everyone's records, a branch's, a department's or only their own.",
          "Access that comes from a relationship, like being a ticket's assignee or someone's manager, is **checked against whether that relationship is still active**. When someone leaves, their open work is handed over and managers are alerted.",
        ],
      },
      {
        heading: "Secure, and white label from day one",
        body: [
          "Passwords are hashed with Argon2id, stored secrets are encrypted, two-factor sign-in works by app or email with recovery codes, and every action is written to the audit trail.",
          "Nothing about the brand is hard-coded. **The product name, logos, theme, emails and PDFs are all set at runtime**, and __seeders__, startup scripts that fill in missing default settings, keep every installation complete without database migrations.",
        ],
      },
    ],
    figure: {
      key: "erp-departments",
      heading: "Every department, one place",
      body: "Sales, projects and invoicing on one side, payroll, assets and HR on the other, all in one system.",
    },
    demo: {
      heading: "The ERP, in one picture",
      body: "Six strands, one for each department, braid into a single rope.",
    },
    close: {
      heading: "Outgrowing your spreadsheets?",
      body: "I'm building a company's whole back office into one system, from the first sale to payroll, with the security and approvals a growing team needs.",
      offers: [
        "Custom ERP and back-office systems",
        "Support desks with SLA engines",
        "Multi-step approval workflows",
        "Fine-grained roles and permissions",
        "Two-factor sign-in and audit trails",
        "White-label products",
      ],
    },
  },
};
