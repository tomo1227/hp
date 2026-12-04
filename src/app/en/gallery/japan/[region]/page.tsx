import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { rgbDataURL } from "@/lib/blurImage";
import { getFilteredPosts, getRegions } from "@/lib/galleryFilter";
import { jsonLdStringify } from "@/lib/jsonLd";

export async function generateStaticParams() {
  const regions = await getRegions({ locale: "en", country: "Japan" });
  return regions.map((region) => ({ region }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ region: string }>;
}): Promise<Metadata> {
  const region = decodeURIComponent((await params).region);
  return {
    title: `Photo Gallery in ${region}, Japan`,
    description: `Photo galleries captured by Tomoki Ota in ${region}, Japan. Browse landscapes and everyday scenes from the region.`,
    alternates: {
      canonical: `https://tomokiota.com/en/gallery/japan/${region}`,
      languages: {
        en: `https://tomokiota.com/en/gallery/japan/${region}`,
        ja: `https://tomokiota.com/ja/gallery/japan/${region}`,
      },
    },
    openGraph: {
      title: `Photo Gallery in ${region}, Japan`,
      description: `Photo galleries captured by Tomoki Ota in ${region}, Japan.`,
      url: `https://tomokiota.com/en/gallery/japan/${region}`,
      type: "website",
      locale: "en_US",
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
    locale: "en",
    country: "Japan",
    region,
  });
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Photo Gallery in ${region}, Japan`,
    description: `Photo galleries captured by Tomoki Ota in ${region}, Japan.`,
    url: `https://tomokiota.com/en/gallery/japan/${region}`,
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
      <Link href="/en/gallery/world">
        <h1 id="tag-lists-title">{region}</h1>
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
