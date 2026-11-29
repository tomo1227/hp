import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { rgbDataURL } from "@/lib/blurImage";
import { getFilteredPosts, getRegions } from "@/lib/galleryFilter";
import { jsonLdStringify } from "@/lib/jsonLd";
import { jaTranslateRegion } from "@/lib/translator";

export async function generateStaticParams() {
  const regions = await getRegions({ locale: "ja", country: "Japan" });
  return regions.map((region) => ({ region }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ region: string }>;
}): Promise<Metadata> {
  const region = decodeURIComponent((await params).region);
  const regionName = jaTranslateRegion(region);
  return {
    title: `${regionName}の写真ギャラリー`,
    description: `太田智暉が日本の${regionName}で撮影した写真のギャラリー一覧です。風景や日常を写真からご覧ください。`,
    alternates: {
      canonical: `https://tomokiota.com/ja/gallery/japan/${region}`,
      languages: {
        ja: `https://tomokiota.com/ja/gallery/japan/${region}`,
        en: `https://tomokiota.com/en/gallery/japan/${region}`,
      },
    },
    openGraph: {
      title: `${regionName}の写真ギャラリー`,
      description: `太田智暉が日本の${regionName}で撮影した写真のギャラリー一覧です。`,
      url: `https://tomokiota.com/ja/gallery/japan/${region}`,
      type: "website",
      locale: "ja_JP",
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ region: string }>;
}) {
  const region = decodeURIComponent((await params).region);
  const galleries = await getFilteredPosts({
    dateOrder: "desc",
    locale: "ja",
    country: "Japan",
    region,
  });
  const regionName = jaTranslateRegion(region);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${regionName}の写真ギャラリー`,
    description: `太田智暉が日本の${regionName}で撮影した写真のギャラリー一覧です。`,
    url: `https://tomokiota.com/ja/gallery/japan/${region}`,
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
      <Link href="/ja/gallery/world">
        <h1 id="tag-lists-title">{regionName}</h1>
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
