import type { MetadataRoute } from "next";
import {
  getAllGrants,
  REGION_LIST,
  CATEGORY_LIST,
  getComboPairs,
  SITE_URL,
} from "@/lib/grants";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const baseEntries: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/about/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/privacy/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  const grantEntries: MetadataRoute.Sitemap = getAllGrants().map((g) => ({
    url: `${SITE_URL}/grant/${g.slug}/`,
    lastModified: g.updatedAt ? new Date(g.updatedAt) : now,
    changeFrequency: "daily",
    priority: 0.9,
  }));

  const regionEntries: MetadataRoute.Sitemap = REGION_LIST.map((r) => ({
    url: `${SITE_URL}/region/${r.slug}/`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const categoryEntries: MetadataRoute.Sitemap = CATEGORY_LIST.map((c) => ({
    url: `${SITE_URL}/category/${c.slug}/`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const comboEntries: MetadataRoute.Sitemap = getComboPairs().map((p) => ({
    url: `${SITE_URL}/combo/${p.combo}/`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.85,
  }));

  return [
    ...baseEntries,
    ...grantEntries,
    ...regionEntries,
    ...categoryEntries,
    ...comboEntries,
  ];
}
