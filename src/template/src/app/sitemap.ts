import type { MetadataRoute } from "next";

import { siteUrl } from "../lib/env";

/** Add your public pages here as you build them. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1 }];
}
