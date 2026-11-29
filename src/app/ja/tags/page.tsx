import type { Metadata } from "next";
import Link from "next/link";
import { getTags as getBlogTags } from "@/lib/blogFilter";
import { getTags as getGalleryTags } from "@/lib/galleryFilter";
import { jaTranslate } from "@/lib/translator";

export const metadata: Metadata = {
  title: "タグ一覧 - ギャラリーとブログのテーマから探す",
  description:
    "tomokiota.com のタグ一覧。写真ギャラリーとブログ記事を「祭り」「夜景」「紅葉」などのテーマ（タグ）から探せます。",
  alternates: {
    canonical: "https://tomokiota.com/ja/tags",
    languages: {
      ja: "https://tomokiota.com/ja/tags",
      en: "https://tomokiota.com/en/tags",
    },
  },
  openGraph: {
    title: "タグ一覧 - ギャラリーとブログのテーマから探す",
    description: "写真ギャラリーとブログ記事をテーマ（タグ）から探せます。",
    url: "https://tomokiota.com/ja/tags",
    type: "website",
    locale: "ja_JP",
  },
};

export default async function Page() {
  const [blogTags, galleryTags] = await Promise.all([
    getBlogTags(),
    getGalleryTags(),
  ]);
  return (
    <div id="tag-lists-wrapper">
      <h1 id="tag-lists-title">タグ一覧</h1>
      <details className="tag-category">
        <summary className="tag-summary">ギャラリー</summary>
        <div id="tag-lists-contents">
          <ul id="tag-lists">
            {galleryTags.map((tag) => (
              <li key={tag}>
                <Link
                  className="tag-list-item"
                  href={`/ja/gallery/tags/${tag}`}
                >
                  {jaTranslate(tag)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </details>

      <details className="tag-category">
        <summary className="tag-summary">ブログ</summary>
        <div id="tag-lists-contents">
          <ul id="tag-lists">
            {blogTags.map((tag) => (
              <li key={tag}>
                <Link className="tag-list-item" href={`/ja/tags/${tag}`}>
                  {jaTranslate(tag)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </details>
    </div>
  );
}
