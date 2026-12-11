import type { MetadataRoute } from "next";
import { contact } from "@/content/cv";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${contact.site}/sitemap.xml`,
  };
}
