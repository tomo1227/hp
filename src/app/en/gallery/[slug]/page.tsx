import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import { GalleryFavoriteButton } from "@/components/features/galleryFavorites";
import { getJstYear } from "@/lib/date";
import { getFilteredPosts, getPostBySlug } from "@/lib/galleryFilter";
import { jsonLdStringify } from "@/lib/jsonLd";

export async function generateStaticParams() {
  const posts = await getFilteredPosts({
    dateOrder: "desc",
    locale: "en",
  });
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata(
  {
    params,
  }: {
    params: Promise<{ slug: string }>;
  },
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const slug = (await params).slug;
  const { frontmatter } = await getPostBySlug(slug, "en");
  const parentMetadata = await parent;
  const parentTitle =
    typeof parentMetadata.title === "string" ? parentMetadata.title : undefined;
  const parentDescription = parentMetadata.description ?? undefined;
  const previousOgpImages = parentMetadata.openGraph?.images || [];
  const previousTwitterImages = parentMetadata.twitter?.images || [];
  const canonicalUrl = `https://tomokiota.com/en/gallery/${slug}`;
  const alternateJaUrl = `https://tomokiota.com/ja/gallery/${slug}`;
  // ja のみの投稿との対称性を保つため、兄弟ロケールの実在を確認してから alternates を組む
  const jaSlugs = new Set(
    (await getFilteredPosts({ dateOrder: "desc", locale: "ja" })).map(
      (post) => post.slug,
    ),
  );
  const hasJaSibling = jaSlugs.has(slug);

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
      locale: "en_US",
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
      languages: hasJaSibling
        ? {
            en: canonicalUrl,
            ja: alternateJaUrl,
          }
        : { en: canonicalUrl },
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const slug = (await params).slug;
  const { frontmatter } = await getPostBySlug(slug, "en");
  const year = getJstYear(frontmatter.date);
  const Component = require(`@/_galleries/en/(${year})/${slug}.mdx`).default;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: frontmatter.title,
    description: frontmatter.description,
    image: frontmatter.ogpImage ? frontmatter.ogpImage.toString() : undefined,
    datePublished: frontmatter.date,
    dateModified: frontmatter.date,
    inLanguage: "en",
    url: `https://tomokiota.com/en/gallery/${slug}`,
    author: {
      "@type": "Person",
      name: "Tomoki Ota",
      url: "https://tomokiota.com/",
    },
    keywords: frontmatter.tags?.join(", "),
    contentLocation: frontmatter.country
      ? { "@type": "Place", name: frontmatter.city || frontmatter.country }
      : undefined,
    mainEntityOfPage: `https://tomokiota.com/en/gallery/${slug}`,
  };

  return (
    <div id="gallery">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD is sanitized (no `<`) and built from trusted content
        dangerouslySetInnerHTML={{ __html: jsonLdStringify(jsonLd) }}
      />
      <div className="gallery-title-row">
        <Link href={`/en/gallery/`}>
          <h1 id="gallery-title">{frontmatter.title}</h1>
        </Link>
        <GalleryFavoriteButton
          item={{
            slug,
            title: frontmatter.title,
            date: frontmatter.date,
            locale: "en",
          }}
          locale="en"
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
