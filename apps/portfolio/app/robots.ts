import { env } from "@httpjpg/env";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/api/og/", "/api/favicon"],
      disallow: ["/api/*", "/*?_draft=*", "/*?_storyblok=*", "/*?_storyblok_tk*"],
    },
    sitemap: `${env.NEXT_PUBLIC_APP_URL}/sitemap.xml`,
  };
}
