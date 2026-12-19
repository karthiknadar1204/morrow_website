import type { MetadataRoute } from "next";
import { paths } from "@/lib/pages";
import { siteOrigin } from "@/lib/product";
export default function sitemap(): MetadataRoute.Sitemap {
  return siteOrigin
    ? paths.map((path) => ({ url: siteOrigin + "/" + path }))
    : [];
}
