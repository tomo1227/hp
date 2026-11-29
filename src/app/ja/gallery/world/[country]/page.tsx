import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { rgbDataURL } from "@/lib/blurImage";
import { getCountries, getFilteredPosts } from "@/lib/galleryFilter";
import { jsonLdStringify } from "@/lib/jsonLd";
import { jaTranslate, jaTranslateCountry } from "@/lib/translator";

export async function generateStaticParams() {
  const countries = await getCountries();
  return countries.map((country) => ({
    country: country,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string }>;
}): Promise<Metadata> {
  const country = decodeURIComponent((await params).country);
  const countryName = jaTranslateCountry(country);
  return {
    title: `${countryName}の写真ギャラリー`,
    description: `太田智暉が${countryName}で撮影した写真のギャラリー一覧です。土地ごとの風景や日常を写真からご覧ください。`,
    alternates: {
      canonical: `https://tomokiota.com/ja/gallery/world/${country}`,
      languages: {
        ja: `https://tomokiota.com/ja/gallery/world/${country}`,
        en: `https://tomokiota.com/en/gallery/world/${country}`,
      },
    },
    openGraph: {
      title: `${countryName}の写真ギャラリー`,
      description: `太田智暉が${countryName}で撮影した写真のギャラリー一覧です。`,
      url: `https://tomokiota.com/ja/gallery/world/${country}`,
      type: "website",
      locale: "ja_JP",
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const country = decodeURIComponent((await params).country);
  const [galleries] = await Promise.all([
    getFilteredPosts({
      dateOrder: "desc",
      locale: "ja",
      country: country,
    }),
  ]);
  const countryName = jaTranslateCountry(country);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${countryName}の写真ギャラリー`,
    description: `太田智暉が${countryName}で撮影した写真のギャラリー一覧です。`,
    url: `https://tomokiota.com/ja/gallery/world/${country}`,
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
      <Link href={`/ja/gallery/world`}>
        <h1 id="tag-lists-title">{countryName}</h1>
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
