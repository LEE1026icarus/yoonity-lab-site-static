import type { MetadataRoute } from "next";
import { createDetailSitemapEntries } from "@/lib/content-details";
import { siteUrl } from "@/lib/site";

// Keep Sheets-backed discovery URLs fresh after content is added without a deployment.
export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return createDetailSitemapEntries(siteUrl);
}
