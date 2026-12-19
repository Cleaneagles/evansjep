import type { MetadataRoute } from "next";
import { canIndex, identity } from "@/lib/identity";

export default function robots(): MetadataRoute.Robots {
  if (!canIndex) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${identity.url}/sitemap.xml` };
}
