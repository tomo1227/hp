import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { rgbDataURL } from "@/lib/blurImage";
import { getFilteredPosts, getTags } from "@/lib/galleryFilter";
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
  return {
    title: `Photo Gallery: ${tag}`,
    description: `Photo galleries by Tomoki Ota related to "${tag}". Browse photos grouped by theme.`,
    alternates: {
      canonical: `https://tomokiota.com/en/gallery/tags/${tag}`,
      languages: {
        en: `https://tomokiota.com/en/gallery/tags/${tag}`,
        ja: `https://tomokiota.com/ja/gallery/tags/${tag}`,
      },
    },
    openGraph: {
      title: `Photo Gallery: ${tag}`,
      description: `Photo galleries by Tomoki Ota related to "${tag}".`,
      url: `https://tomokiota.com/en/gallery/tags/${tag}`,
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
  const galleries = await getFilteredPosts({
    dateOrder: "desc",
    locale: "en",
    tag: tag,
  });
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Photo Gallery: ${tag}`,
    description: `Photo galleries by Tomoki Ota related to "${tag}".`,
    url: `https://tomokiota.com/en/gallery/tags/${tag}`,
    inLanguage: "en",
    author: { "@type": "Person", name: "Tomoki Ota" },
    hasPart: galleries.slice(0, 30).map((gallery) => ({
      "@type": "ImageObject",
      name: gallery.frontmatter.title,
      contentUrl: `https://tomokiota.com/en/gallery/${gallery.slug}`,
    })),
  };
  return (
    <div id="tag-lists-wrapper">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD is sanitized (no `<`) and built from trusted content
        dangerouslySetInnerHTML={{ __html: jsonLdStringify(jsonLd) }}
      />
      <Link href={`/en/tags`}>
        <h1 id="tag-lists-title">{tag}</h1>
      </Link>
      <section className="cards-container">
        {galleries.map((gallery) => (
          <Link
            className="card"
            key={gallery.slug}
            href={`/en/gallery/${gallery.slug}`}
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
