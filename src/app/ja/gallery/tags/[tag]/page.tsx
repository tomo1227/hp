import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { rgbDataURL } from "@/lib/blurImage";
import { getFilteredPosts, getTags } from "@/lib/galleryFilter";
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
  return {
    title: `${tagName}の写真ギャラリー`,
    description: `「${tagName}」に関連する太田智暉の写真ギャラリー一覧です。テーマごとに写真をご覧ください。`,
    alternates: {
      canonical: `https://tomokiota.com/ja/gallery/tags/${tag}`,
      languages: {
        ja: `https://tomokiota.com/ja/gallery/tags/${tag}`,
        en: `https://tomokiota.com/en/gallery/tags/${tag}`,
      },
    },
    openGraph: {
      title: `${tagName}の写真ギャラリー`,
      description: `「${tagName}」に関連する太田智暉の写真ギャラリー一覧です。`,
      url: `https://tomokiota.com/ja/gallery/tags/${tag}`,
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
  const galleries = await getFilteredPosts({
    dateOrder: "desc",
    locale: "ja",
    tag: tag,
  });
  const tagName = jaTranslate(tag);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${tagName}の写真ギャラリー`,
    description: `「${tagName}」に関連する太田智暉の写真ギャラリー一覧です。`,
    url: `https://tomokiota.com/ja/gallery/tags/${tag}`,
    inLanguage: "ja",
    author: { "@type": "Person", name: "Tomoki Ota" },
    hasPart: galleries.slice(0, 30).map((gallery) => ({
      "@type": "ImageObject",
      name: gallery.frontmatter.title,
      contentUrl: `https://tomokiota.com/ja/gallery/${gallery.slug}`,
    })),
  };
  return (
    <div id="tag-lists-wrapper">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD is sanitized (no `<`) and built from trusted content
        dangerouslySetInnerHTML={{ __html: jsonLdStringify(jsonLd) }}
      />
      <Link href={`/ja/tags`}>
        <h1 id="tag-lists-title">{tagName}</h1>
      </Link>
      <section className="cards-container">
        {galleries.map((gallery) => (
          <Link
            className="card"
            key={gallery.slug}
            href={`/ja/gallery/${gallery.slug}`}
          >
            <Image
              src={`${gallery.frontmatter.galleryImage}`}
              alt={`${gallery.frontmatter.title}-img`}
              width={1000}
              height={1000}
              id={`${gallery.slug}-image`}
              className="aspect-square object-cover object-center w-full h-auto"
              placeholder="blur"
              blurDataURL={rgbDataURL(192, 192, 192)}
            />
            <div className="card-title">{gallery.frontmatter.title}</div>
          </Link>
        ))}
      </section>
    </div>
  );
}
