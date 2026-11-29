import type { Metadata } from "next";
import { BlogBookmarkList } from "@/components/features/blogBookmarks";
import { getFilteredPosts, getTags } from "@/lib/blogFilter";
import { formattedDate } from "@/lib/date";
import { jsonLdStringify } from "@/lib/jsonLd";
import { jaTranslate } from "@/lib/translator";

export async function generateStaticParams() {
  const tags = await getTags();
  return tags.map((tag) => ({
    tag: tag,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const tag = decodeURIComponent((await params).tag);
  const tagName = jaTranslate(tag);
  const encodedTag = encodeURIComponent(tag);
  const canonicalUrl = `https://tomokiota.com/ja/tags/${encodedTag}`;
  const alternateEnUrl = `https://tomokiota.com/en/tags/${encodedTag}`;

  return {
    title: `${tagName}のブログ記事一覧`,
    description: `「${tagName}」に関連する太田智暉のブログ記事一覧です。旅の記録や撮影の裏側を読むことができます。`,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        ja: canonicalUrl,
        en: alternateEnUrl,
      },
    },
    openGraph: {
      title: `${tagName}のブログ記事一覧`,
      description: `「${tagName}」に関連する太田智暉のブログ記事一覧です。`,
      url: canonicalUrl,
      type: "website",
      locale: "ja_JP",
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const tag = decodeURIComponent((await params).tag);
  const posts = await getFilteredPosts({
    dateOrder: "desc",
    locale: "ja",
    tag: tag,
  });
  const tagName = jaTranslate(tag);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${tagName}のブログ記事一覧`,
    description: `「${tagName}」に関連する太田智暉のブログ記事一覧です。`,
    url: `https://tomokiota.com/ja/tags/${tag}`,
    inLanguage: "ja",
    author: { "@type": "Person", name: "Tomoki Ota" },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: posts.slice(0, 30).map((post, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: post.frontmatter.title,
        url: `https://tomokiota.com/ja/blogs/${post.slug}`,
      })),
    },
  };
  const items = posts.map((post) => ({
    slug: post.slug,
    title: post.frontmatter.title,
    date: post.frontmatter.date,
    displayDate: formattedDate(post.frontmatter.date),
    tags: post.frontmatter.tags,
    locale: "ja" as const,
  }));
  return (
    <div className="blog-index">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD is sanitized (no `<`) and built from trusted content
        dangerouslySetInnerHTML={{ __html: jsonLdStringify(jsonLd) }}
      />
      <h1 className="blog-index-title">{tagName}</h1>
      <BlogBookmarkList items={items} locale="ja" />
    </div>
  );
}
