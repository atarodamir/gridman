import type { MetadataRoute } from "next";

// robots.txt — explicit permission for AI crawlers (GEO/AIO)
export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://appleplus.ir";
  return {
    rules: [
      {
        // Allow all major search + AI crawlers
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/admin/", "/cart"],
      },
      // Explicit allow for AI engine crawlers (GEO/AIO)
      { userAgent: "GPTBot", allow: "/" },
      { userAgent: "OAI-SearchBot", allow: "/" },
      { userAgent: "ClaudeBot", allow: "/" },
      { userAgent: "Claude-Web", allow: "/" },
      { userAgent: "PerplexityBot", allow: "/" },
      { userAgent: "Perplexity-User", allow: "/" },
      { userAgent: "Google-Extended", allow: "/" },
      { userAgent: "Applebot-Extended", allow: "/" },
      { userAgent: "Amazonbot", allow: "/" },
      { userAgent: "Bytespider", allow: "/" },
      { userAgent: "CohereAI", allow: "/" },
      { userAgent: "Meta-ExternalAgent", allow: "/" },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
