// sitemap.xml を sitemaps.org 0.9 の公式 XSD に適合する要素順序で出力する。
// Next.js 内蔵の sitemap ルートは <xhtml:link> を <loc> と <lastmod> の間に出すため
// 厳密なスキーマ検証で不適合になる（Google は許容するが、バリデータによってはエラー）。
// ここでは loc → lastmod → changefreq → priority → xhtml:link の順で生成する。
import { buildSitemapEntries } from "@/lib/sitemapData";

export type SitemapEntry = {
  url: string;
  lastModified?: Date | string;
  changeFrequency?:
    | "always"
    | "hourly"
    | "daily"
    | "weekly"
    | "monthly"
    | "yearly"
    | "never";
  priority?: number;
  alternates?: { hreflang: string; href: string }[];
};

// XML の 5 つの特殊文字をエスケープ（URL の & や属性値の " を壊さない）
function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// W3C Datetime（秒精度・UTC）に正規化。toISOString() のミリ秒は不要なので落とす
function toW3CDate(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid lastmod date: ${String(value)}`);
  }
  return `${date.toISOString().slice(0, 19)}Z`;
}

export function renderSitemapXml(entries: SitemapEntry[]): string {
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ];
  for (const entry of entries) {
    lines.push("<url>");
    lines.push(`<loc>${escapeXml(entry.url)}</loc>`);
    if (entry.lastModified !== undefined) {
      lines.push(`<lastmod>${toW3CDate(entry.lastModified)}</lastmod>`);
    }
    if (entry.changeFrequency !== undefined) {
      lines.push(`<changefreq>${entry.changeFrequency}</changefreq>`);
    }
    if (entry.priority !== undefined) {
      lines.push(`<priority>${entry.priority}</priority>`);
    }
    for (const alt of entry.alternates ?? []) {
      lines.push(
        `<xhtml:link rel="alternate" hreflang="${escapeXml(alt.hreflang)}" href="${escapeXml(alt.href)}" />`,
      );
    }
    lines.push("</url>");
  }
  lines.push("</urlset>");
  return `${lines.join("\n")}\n`;
}

export const dynamic = "force-static";

export async function GET(): Promise<Response> {
  const entries = await buildSitemapEntries();
  return new Response(renderSitemapXml(entries), {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
