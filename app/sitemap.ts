import type { MetadataRoute } from "next";
import { contact } from "@/content/cv";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${contact.site}/` }, { url: `${contact.site}${contact.cv}` }];
}
