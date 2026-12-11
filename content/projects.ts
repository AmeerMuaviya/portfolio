import { moreWork, pagewright, platforms, type Project } from "./cv";

// The longer project texts. What Ameer did comes from cv.ts. What each product does comes
// from the public Dealverse, Signverse and Propverse websites, and from Pagewright's README.
// Same rule as cv.ts: do not add claims, numbers or clients that are not in those places.
const stories: Record<string, readonly string[]> = {
  signverse: [
    "An e-signature product for South African professionals. Place the fields exactly where they belong on a document, send it to every party, and keep a sealed record that can be verified later.",
    "Built and launched as a paid product, as sole engineer. Signing is tamper-evident, so a document changed after it was signed gives itself away. Subscriptions are billed through Payfast.",
    "A partner API connects Signverse to the Propverse CRM, the system estate agencies already run their listings and deals in.",
  ],
  dealverse: [
    "One workspace for conveyancers, who carry a property sale from first instruction to registration. Every transfer keeps its parties, documents, milestones and tasks together.",
    "Built and launched as sole engineer. Due dates cascade through reusable checklists, clients hear about finished milestones on WhatsApp, and signings and lodgements show up in Google Calendar or Outlook. A partner API lets agencies send their deals straight in.",
    "An AI reporting engine turns a plain-language request into a scheduled customer report.",
  ],
  "agency-website-platform": [
    "Websites for real estate agencies and their branches, all run by one platform. More than 50 sites and 10,000+ live listings share a single server, which cuts hosting overhead.",
    "Listings arrive from the CRM through a secure sync, so the websites and the CRM work from the same properties.",
    "The platform also blocks bot traffic. Agencies that run their own website are covered too, through an API they can build on.",
  ],
  pagewright: [
    "An open-source document engine with a designer that can be embedded in other products. Drag and drop a layout, connect it to JSON data, and it becomes a print-ready PDF that looks identical on every machine.",
    "Templates are plain HTML with a safe template language. The editor and the renderer share one pagination engine, so the preview always matches the final PDF.",
    "An MCP server opens the same operations to AI agents, so LLMs can create, validate and render templates just as people do.",
  ],
  propverse: [
    "One cloud platform where South African estate agencies run their listings, leads, marketing and deals, from mandate to registration.",
    "Built its automated WhatsApp marketing campaigns, which run on the official Business API and are now used by 70 agencies.",
    "Expanded listing syndication to three new international portals. Each has its own feed format and delivery method, so the same listing is prepared differently for every one.",
    "Shipped new product modules and kept the production platform stable for agencies that use it daily.",
  ],
  "enterprise-service-management": [
    "Five connected applications for one corporate client: Service Management, Admin, Expense, Statements and Inventory.",
    "Built the Service Management application end to end. It covers service request handling, asset and job management, engineer management and SLA tracking, and it runs across several regions and languages.",
    "Delivered the SAP integration that synchronizes client records into the platform, and extended the other four applications with new features.",
  ],
  "shopify-catalog-automation": [
    "Five live Shopify stores and more than 350,000 products, kept up to date automatically. The platform reads the client's own inventory and pricing files and keeps products, prices and stock in sync.",
    "At that volume, reliability is the hard part. Changes are queued and processed in parallel, held strictly inside Shopify's rate limits, and backed by thorough error handling, so every product, price and stock change arrives accurately and none is lost.",
  ],
  "internal-erp": [
    "The platform DevGiant runs its own business on, currently being built. The company makes SaaS products for real estate agencies and conveyancing firms, plus custom platforms for enterprise and e-commerce clients, and this is the system behind that work.",
    "It covers sales, projects and invoicing on the client side, and payroll, assets and HR on the company side, so every department works from one place.",
  ],
};

export const projects: readonly Project[] = [...platforms, pagewright, ...moreWork].map((project) => ({
  ...project,
  points: stories[project.slug] ?? project.points,
}));
