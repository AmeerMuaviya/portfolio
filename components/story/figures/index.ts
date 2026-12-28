import type { ComponentType } from "react";
import * as d from "./dealverse";
import * as w from "./pagestencil";
import * as p from "./platforms";
import * as s from "./signverse";

// The drawing beside each chapter, by the key named in content/details.ts.
export const figures: Record<string, ComponentType> = {
  "signverse-fields": s.Fields,
  "signverse-links": s.Links,
  "signverse-otp": s.Otp,
  "signverse-own-fields": s.OwnFields,
  "signverse-tamper": s.Tamper,
  "signverse-verify": s.Verify,
  "signverse-connected": s.Connected,

  "dealverse-grow": d.Grow,
  "dealverse-milestones": d.Milestones,
  "dealverse-loop": d.Loop,
  "dealverse-deeds": d.Deeds,
  "dealverse-close": d.Close,
  "dealverse-report": d.Report,

  "agency-one-server": p.OneServer,
  "agency-sync": p.Sync,
  "agency-bots": p.Bots,
  "agency-api": p.Api,

  "propverse-hub": p.Hub,
  "propverse-whatsapp": p.WhatsApp,
  "propverse-portals": p.Portals,
  "propverse-steady": p.Steady,

  "esm-five": p.Five,
  "esm-request": p.Request,
  "esm-regions": p.Regions,
  "esm-sap": p.Sap,

  "shopify-files": p.Files,
  "shopify-queue": p.Queue,
  "shopify-limit": p.Limit,

  "erp-one": p.One,
  "erp-departments": p.Departments,

  "pagestencil-json": w.Json,
  "pagestencil-merge": w.Merge,
  "pagestencil-editor": w.Editor,
  "pagestencil-pages": w.Pages,
  "pagestencil-preview": w.Preview,
  "pagestencil-ship": w.Ship,
  "pagestencil-mcp": w.Mcp,
};
