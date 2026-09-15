import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/login",
        "/create-account",
        "/recover-account",
        "/reset-password",
        "/my-progress",
      ],
    },
    sitemap: "https://letschatenglish.net/sitemap.xml",
  };
}
