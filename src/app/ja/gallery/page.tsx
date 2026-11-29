import type { Metadata } from "next";
import { GalleryFavoritesTabs } from "@/components/features/galleryFavorites";
import { getFilteredPosts, getTags } from "@/lib/galleryFilter";

export const metadata: Metadata = {
  title: "写真ギャラリー - 日本と世界の旅の記録",
  description:
    "旅行者・写真家 太田智暉（Tomoki Ota）による写真ギャラリー。日本全国と世界各国で撮影した風景・祭り・日常の写真を国・地域・タグから閲覧できます。",
  alternates: {
    canonical: "https://tomokiota.com/ja/gallery",
    languages: {
      ja: "https://tomokiota.com/ja/gallery",
      en: "https://tomokiota.com/en/gallery",
    },
  },
  openGraph: {
    title: "写真ギャラリー - 日本と世界の旅の記録",
    description:
      "日本全国と世界各国で撮影した風景・祭り・日常の写真を国・地域・タグから閲覧できます。",
    url: "https://tomokiota.com/ja/gallery",
    type: "website",
    locale: "ja_JP",
  },
};

export default async function Page() {
  const [galleries, tags] = await Promise.all([
    getFilteredPosts({
      dateOrder: "desc",
      locale: "ja",
    }),
    getTags({ locale: "ja" }),
  ]);
  const items = galleries.map((gallery) => ({
    slug: gallery.slug,
    title: gallery.frontmatter.title,
    image: `${gallery.frontmatter.galleryImage}`,
    tags: gallery.frontmatter.tags ?? [],
    city: gallery.frontmatter.city,
    region: gallery.frontmatter.region,
    country: gallery.frontmatter.country,
    locale: "ja" as const,
  }));

  return <GalleryFavoritesTabs items={items} locale="ja" tags={tags} />;
}
