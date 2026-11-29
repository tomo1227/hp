import { jaModel, Parser } from "budoux";
import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import { GalleryFavoriteButton } from "@/components/features/galleryFavorites";
import { getJstYear } from "@/lib/date";
import { getFilteredPosts, getPostBySlug } from "@/lib/galleryFilter";
import { jsonLdStringify } from "@/lib/jsonLd";

export async function generateStaticParams() {
  const posts = await getFilteredPosts({
    dateOrder: "desc",
    locale: "ja",
  });
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

const parser = new Parser(jaModel);

// ja にのみ存在する投稿（例: tanzanjinja-snow）では、存在しない en ページへの
// hreflang を出力しないよう、兄弟ロケールの実在を確認してから alternates を組む
export async function generateMetadata(
  {
    params,
  }: {
    params: Promise<{ slug: string }>;
  },
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const slug = (await params).slug;
  const { frontmatter } = await getPostBySlug(slug, "ja");
  const parentMetadata = await parent;
  const parentTitle =
    typeof parentMetadata.title === "string" ? parentMetadata.title : undefined;
  const parentDescription = parentMetadata.description ?? undefined;
  const previousOgpImages = parentMetadata.openGraph?.images || [];
  const previousTwitterImages = parentMetadata.twitter?.images || [];
  const canonicalUrl = `https://tomokiota.com/ja/gallery/${slug}`;
  const alternateEnUrl = `https://tomokiota.com/en/gallery/${slug}`;
  const enSlugs = new Set(
    (await getFilteredPosts({ dateOrder: "desc", locale: "en" })).map(
      (post) => post.slug,
    ),
  );
  const hasEnSibling = enSlugs.has(slug);

  return {
    title: frontmatter.title || parentTitle,
    description: frontmatter.description || parentDescription,
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title: frontmatter.title || parentTitle,
      description: frontmatter.description || parentDescription,
      publishedTime: frontmatter.date,
      authors: ["Tomoki Ota"],
      tags: frontmatter.tags,
      locale: "ja_JP",
      images: frontmatter.ogpImage
        ? `${frontmatter.ogpImage}`
        : previousOgpImages,
    },
    twitter: {
      images: frontmatter.ogpImage
        ? `${frontmatter.ogpImage}`
        : previousTwitterImages,
    },
    alternates: {
      canonical: canonicalUrl,
      languages: hasEnSibling
        ? {
            ja: canonicalUrl,
            en: alternateEnUrl,
          }
        : { ja: canonicalUrl },
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const slug = (await params).slug;
  const { frontmatter } = await getPostBySlug(slug, "ja");
  const year = getJstYear(frontmatter.date);
  const Component = require(`@/_galleries/ja/(${year})/${slug}.mdx`).default;
  const splittedTitle = parser.parse(frontmatter.title);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: frontmatter.title,
    description: frontmatter.description,
    image: frontmatter.ogpImage ? frontmatter.ogpImage.toString() : undefined,
    datePublished: frontmatter.date,
    dateModified: frontmatter.date,
    inLanguage: "ja",
    url: `https://tomokiota.com/ja/gallery/${slug}`,
    author: {
      "@type": "Person",
      name: "Tomoki Ota",
      url: "https://tomokiota.com/",
    },
    keywords: frontmatter.tags?.join(", "),
    contentLocation: frontmatter.country
      ? { "@type": "Place", name: frontmatter.city || frontmatter.country }
      : undefined,
    mainEntityOfPage: `https://tomokiota.com/ja/gallery/${slug}`,
  };
  return (
    <div id="gallery">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD is sanitized (no `<`) and built from trusted content
        dangerouslySetInnerHTML={{ __html: jsonLdStringify(jsonLd) }}
      />
      <div className="gallery-title-row">
        <Link href={`/ja/gallery/`}>
          <h1 id="gallery-title">
            {splittedTitle.map((word) => (
              <span key={word}>{word}</span>
            ))}
          </h1>
        </Link>
        <GalleryFavoriteButton
          item={{
            slug,
            title: frontmatter.title,
            date: frontmatter.date,
            locale: "ja",
          }}
          locale="ja"
        />
      </div>
      <article
        className="markdown flex flex-col justify-center items-center"
        style={{ position: "relative" }}
      >
        <Component />
      </article>
    </div>
  );
}
