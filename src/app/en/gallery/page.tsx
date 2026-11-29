import type { Metadata } from "next";
import { GalleryFavoritesTabs } from "@/components/features/galleryFavorites";
import { getFilteredPosts, getTags } from "@/lib/galleryFilter";

export const metadata: Metadata = {
  title: "Photo Gallery - Travel Photos from Japan and Around the World",
  description:
    "Photo gallery by Tomoki Ota, traveler and photographer. Browse landscapes, festivals, and everyday scenes captured across Japan and around the world, filtered by country, region, and tag.",
  alternates: {
    canonical: "https://tomokiota.com/en/gallery",
    languages: {
      en: "https://tomokiota.com/en/gallery",
      ja: "https://tomokiota.com/ja/gallery",
    },
  },
  openGraph: {
    title: "Photo Gallery - Travel Photos from Japan and Around the World",
    description:
      "Browse landscapes, festivals, and everyday scenes captured across Japan and around the world, filtered by country, region, and tag.",
    url: "https://tomokiota.com/en/gallery",
    type: "website",
    locale: "en_US",
  },
};

export default async function Page() {
  const [galleries, tags] = await Promise.all([
    getFilteredPosts({
      dateOrder: "desc",
      locale: "en",
    }),
    getTags({ locale: "en" }),
  ]);
  const items = galleries.map((gallery) => ({
    slug: gallery.slug,
    title: gallery.frontmatter.title,
    image: `${gallery.frontmatter.galleryImage}`,
    tags: gallery.frontmatter.tags ?? [],
    city: gallery.frontmatter.city,
    region: gallery.frontmatter.region,
    country: gallery.frontmatter.country,
    locale: "en" as const,
  }));

  return <GalleryFavoritesTabs items={items} locale="en" tags={tags} />;
}
