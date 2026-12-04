import type { MetadataRoute } from "next";

// AI 検索（ChatGPT / Perplexity / Claude / Gemini など）に引用されやすくするため、
// 主要 AI クローラーを明示的に許可する。
const aiCrawlers = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot",
  "Applebot-Extended",
  "Amazonbot",
  "CCBot",
  "Bytespider",
  "meta-externalagent",
  "YouBot",
  "Cotoyogi",
  "Diffbot",
  "PetalBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/ja/private/", "/en/private/", "/admin/", "/api/"],
      },
      {
        userAgent: aiCrawlers,
        allow: "/",
        disallow: ["/ja/private/", "/en/private/", "/admin/", "/api/"],
      },
    ],
    sitemap: "https://tomokiota.com/sitemap.xml",
    host: "https://tomokiota.com",
  };
}
