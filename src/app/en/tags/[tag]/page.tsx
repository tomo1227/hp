import type { Metadata } from "next";
import { BlogBookmarkList } from "@/components/features/blogBookmarks";
import { getFilteredPosts, getTags } from "@/lib/blogFilter";
import { formattedDate } from "@/lib/date";
import { jsonLdStringify } from "@/lib/jsonLd";

export async function generateStaticParams() {
  const tags = await getTags({ locale: "en" });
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
  const encodedTag = encodeURIComponent(tag);
  const canonicalUrl = `https://tomokiota.com/en/tags/${encodedTag}`;
  const alternateJaUrl = `https://tomokiota.com/ja/tags/${encodedTag}`;

  return {
    title: `Blog Posts Tagged "${tag}"`,
    description: `Blog posts by Tomoki Ota related to "${tag}". Read travel logs and stories behind the photos.`,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: canonicalUrl,
        ja: alternateJaUrl,
      },
    },
    openGraph: {
      title: `Blog Posts Tagged "${tag}"`,
      description: `Blog posts by Tomoki Ota related to "${tag}".`,
      url: canonicalUrl,
      type: "website",
      locale: "en_US",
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
    locale: "en",
    tag: tag,
  });
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Blog Posts Tagged "${tag}"`,
    description: `Blog posts by Tomoki Ota related to "${tag}".`,
    url: `https://tomokiota.com/en/tags/${tag}`,
    inLanguage: "en",
    author: { "@type": "Person", name: "Tomoki Ota" },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: posts.slice(0, 30).map((post, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: post.frontmatter.title,
        url: `https://tomokiota.com/en/blogs/${post.slug}`,
      })),
    },
  };
  const items = posts.map((post) => ({
    slug: post.slug,
    title: post.frontmatter.title,
    date: post.frontmatter.date,
    displayDate: formattedDate(post.frontmatter.date),
    tags: post.frontmatter.tags,
    locale: "en" as const,
  }));
  return (
    <div className="blog-index">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD is sanitized (no `<`) and built from trusted content
        dangerouslySetInnerHTML={{ __html: jsonLdStringify(jsonLd) }}
      />
      <h1 className="blog-index-title">{tag}</h1>
      <BlogBookmarkList items={items} locale="en" />
    </div>
  );
}
