// sitemap.xml のエントリデータを構築する。
// Next.js の app/sitemap.ts は <xhtml:link>（hreflang）を <lastmod> より前に
// 出力するため、sitemaps.org 0.9 の公式 XSD（loc → lastmod → changefreq →
// priority → その他名前空間）に違反する。そのためデータ構築だけをここに置き、
// 要素順序を制御できるカスタムルート（app/sitemap.xml/route.ts）で XML 化する。

import type { SitemapEntry } from "@/app/sitemap.xml/route";
import {
  getFilteredPosts as getBlogPosts,
  getTags as getBlogTags,
} from "@/lib/blogFilter";
import { parseDateAsJst } from "@/lib/date";
import {
  getCountries,
  getFilteredPosts as getGalleryPosts,
  getTags as getGalleryTags,
  getRegions,
} from "@/lib/galleryFilter";

const BASE_URL = "https://tomokiota.com";

// ビルド時の最新コンテンツ日付（ビルドのたびに変わらない決定的な値にする）
const LATEST_CONTENT_DATE = new Date("2026-01-01T00:00:00+09:00");

function localeAlternates(
  jaPath: string,
  enPath: string,
): SitemapEntry["alternates"] {
  return [
    { hreflang: "ja", href: `${BASE_URL}${jaPath}` },
    { hreflang: "en", href: `${BASE_URL}${enPath}` },
  ];
}

// スラッグは MDX の frontmatter 値をそのまま使うため、URL としてエンコードする
// （例: "United States" → "United%20States"。ページの canonical と一致させる）
function segment(raw: string): string {
  return encodeURIComponent(raw);
}

// 両ロケールで同一パス構造の静的ページ（/ja/... と /en/... のペア）
function staticEntry(path: string, priority: number): SitemapEntry {
  const isJa = path.startsWith("/ja/");
  const sibling = isJa
    ? path.replace(/^\/ja\//, "/en/")
    : path.replace(/^\/en\//, "/ja/");
  return {
    url: `${BASE_URL}${path}`,
    lastModified: LATEST_CONTENT_DATE,
    changeFrequency: "daily",
    priority,
    alternates: localeAlternates(isJa ? path : sibling, isJa ? sibling : path),
  };
}

// ルート（/）は単一URL。/ja・/en というURLは存在しない（プロキシは / を書き換えない）ため
// alternates を付けない（404 への hreflang になるのを防ぐ）
function rootEntry(): SitemapEntry {
  return {
    url: `${BASE_URL}/`,
    lastModified: LATEST_CONTENT_DATE,
    changeFrequency: "daily",
    priority: 1.0,
  };
}

// ロケール非依存の単一URLページ（/terms など）。兄弟ロケールは存在しない
function singleEntry(path: string, priority: number): SitemapEntry {
  return {
    url: `${BASE_URL}${path}`,
    lastModified: LATEST_CONTENT_DATE,
    changeFrequency: "monthly",
    priority,
  };
}

export async function buildSitemapEntries(): Promise<SitemapEntry[]> {
  const [
    blogJa,
    blogEn,
    galleryJa,
    galleryEn,
    blogTags,
    galleryTags,
    countries,
    regionsJa,
    regionsEn,
  ] = await Promise.all([
    getBlogPosts({ dateOrder: "desc", locale: "ja" }),
    getBlogPosts({ dateOrder: "desc", locale: "en" }),
    getGalleryPosts({ dateOrder: "desc", locale: "ja" }),
    getGalleryPosts({ dateOrder: "desc", locale: "en" }),
    getBlogTags({ locale: "ja" }),
    getGalleryTags({ locale: "ja" }),
    getCountries({ locale: "ja" }),
    getRegions({ locale: "ja", country: "Japan" }),
    getRegions({ locale: "en", country: "Japan" }),
  ]);

  // リージョン一覧ページのパラメータは gallery/japan/[region] の
  // generateStaticParams（国=Japan でフィルタ）と一致させる
  const regionSet = new Set(
    [...regionsJa].filter((region) => regionsEn.includes(region)),
  );

  // ギャラリーの兄弟ロケール版が実在するスラッグだけ alternates を付ける
  // （tanzanjinja-snow のように ja のみの投稿では、存在しない en URL への
  //   hreflang / 404・500 ページへの参照を防ぐ）
  const gallerySlugsJa = new Set(galleryJa.map((post) => post.slug));
  const gallerySlugsEn = new Set(galleryEn.map((post) => post.slug));

  const staticRoutes: SitemapEntry[] = [
    rootEntry(),
    singleEntry("/terms", 0.3),
    staticEntry("/ja/blogs", 0.9),
    staticEntry("/en/blogs", 0.9),
    staticEntry("/ja/gallery", 0.9),
    staticEntry("/en/gallery", 0.9),
    staticEntry("/ja/gallery/world", 0.8),
    staticEntry("/en/gallery/world", 0.8),
    staticEntry("/ja/tags", 0.6),
    staticEntry("/en/tags", 0.6),
    staticEntry("/ja/calendar", 0.6),
    staticEntry("/en/calendar", 0.6),
    staticEntry("/ja/contact", 0.3),
    staticEntry("/en/contact", 0.3),
    staticEntry("/ja/contact/thanks", 0.1),
    staticEntry("/en/contact/thanks", 0.1),
    staticEntry("/ja/travel", 0.9),
    staticEntry("/en/travel", 0.9),
  ];

  const blogRoutes: SitemapEntry[] = blogJa.map((post) => ({
    url: `${BASE_URL}/ja/blogs/${post.slug}`,
    lastModified: parseDateAsJst(post.frontmatter.date),
    changeFrequency: "weekly",
    priority: 0.7,
    alternates: localeAlternates(
      `/ja/blogs/${post.slug}`,
      `/en/blogs/${post.slug}`,
    ),
  }));

  const blogRoutesEn: SitemapEntry[] = blogEn.map((post) => ({
    url: `${BASE_URL}/en/blogs/${post.slug}`,
    lastModified: parseDateAsJst(post.frontmatter.date),
    changeFrequency: "weekly",
    priority: 0.7,
    alternates: localeAlternates(
      `/ja/blogs/${post.slug}`,
      `/en/blogs/${post.slug}`,
    ),
  }));

  const galleryRoutes: SitemapEntry[] = galleryJa.map((post) => ({
    url: `${BASE_URL}/ja/gallery/${segment(post.slug)}`,
    lastModified: parseDateAsJst(post.frontmatter.date),
    changeFrequency: "monthly",
    priority: 0.5,
    alternates: gallerySlugsEn.has(post.slug)
      ? localeAlternates(
          `/ja/gallery/${segment(post.slug)}`,
          `/en/gallery/${segment(post.slug)}`,
        )
      : undefined,
  }));

  const galleryRoutesEn: SitemapEntry[] = galleryEn.map((post) => ({
    url: `${BASE_URL}/en/gallery/${segment(post.slug)}`,
    lastModified: parseDateAsJst(post.frontmatter.date),
    changeFrequency: "monthly",
    priority: 0.5,
    alternates: gallerySlugsJa.has(post.slug)
      ? localeAlternates(
          `/ja/gallery/${segment(post.slug)}`,
          `/en/gallery/${segment(post.slug)}`,
        )
      : undefined,
  }));

  const countryRoutes: SitemapEntry[] = countries.flatMap((country) => [
    {
      url: `${BASE_URL}/ja/gallery/world/${segment(country)}`,
      lastModified: LATEST_CONTENT_DATE,
      changeFrequency: "monthly" as const,
      priority: 0.5,
      alternates: localeAlternates(
        `/ja/gallery/world/${segment(country)}`,
        `/en/gallery/world/${segment(country)}`,
      ),
    },
    {
      url: `${BASE_URL}/en/gallery/world/${segment(country)}`,
      lastModified: LATEST_CONTENT_DATE,
      changeFrequency: "monthly" as const,
      priority: 0.5,
      alternates: localeAlternates(
        `/ja/gallery/world/${segment(country)}`,
        `/en/gallery/world/${segment(country)}`,
      ),
    },
  ]);

  const regionRoutes: SitemapEntry[] = [...regionSet].flatMap((region) => [
    {
      url: `${BASE_URL}/ja/gallery/japan/${segment(region)}`,
      lastModified: LATEST_CONTENT_DATE,
      changeFrequency: "monthly" as const,
      priority: 0.5,
      alternates: localeAlternates(
        `/ja/gallery/japan/${segment(region)}`,
        `/en/gallery/japan/${segment(region)}`,
      ),
    },
    {
      url: `${BASE_URL}/en/gallery/japan/${segment(region)}`,
      lastModified: LATEST_CONTENT_DATE,
      changeFrequency: "monthly" as const,
      priority: 0.5,
      alternates: localeAlternates(
        `/ja/gallery/japan/${segment(region)}`,
        `/en/gallery/japan/${segment(region)}`,
      ),
    },
  ]);

  const tagRoutes: SitemapEntry[] = [
    ...new Set([...blogTags, ...galleryTags]),
  ].flatMap((tag) => [
    {
      url: `${BASE_URL}/ja/tags/${segment(tag)}`,
      lastModified: LATEST_CONTENT_DATE,
      changeFrequency: "weekly" as const,
      priority: 0.4,
      alternates: localeAlternates(
        `/ja/tags/${segment(tag)}`,
        `/en/tags/${segment(tag)}`,
      ),
    },
    {
      url: `${BASE_URL}/en/tags/${segment(tag)}`,
      lastModified: LATEST_CONTENT_DATE,
      changeFrequency: "weekly" as const,
      priority: 0.4,
      alternates: localeAlternates(
        `/ja/tags/${segment(tag)}`,
        `/en/tags/${segment(tag)}`,
      ),
    },
  ]);

  return [
    ...staticRoutes,
    ...blogRoutes,
    ...blogRoutesEn,
    ...galleryRoutes,
    ...galleryRoutesEn,
    ...countryRoutes,
    ...regionRoutes,
    ...tagRoutes,
  ];
}
