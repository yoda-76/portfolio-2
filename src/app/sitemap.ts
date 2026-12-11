import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/profile";
import { notes } from "@/data/notes";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/crop-health`, changeFrequency: "monthly", priority: 0.8 },
    ...notes.filter((n) => !n.draft).map((n) => ({ url: `${SITE_URL}/notes/${n.slug}`, priority: 0.6 })),
  ];
}
