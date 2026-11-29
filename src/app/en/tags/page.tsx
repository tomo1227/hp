import type { Metadata } from "next";
import Link from "next/link";
import { getTags as getBlogTags } from "@/lib/blogFilter";
import { getTags as getGalleryTags } from "@/lib/galleryFilter";

export const metadata: Metadata = {
  title: "All Tags - Browse Galleries and Blog Posts by Theme",
  description:
    "Tag index for tomokiota.com. Browse photo galleries and blog posts by themes such as festivals, night views, and autumn leaves.",
  alternates: {
    canonical: "https://tomokiota.com/en/tags",
    languages: {
      en: "https://tomokiota.com/en/tags",
      ja: "https://tomokiota.com/ja/tags",
    },
  },
  openGraph: {
    title: "All Tags - Browse Galleries and Blog Posts by Theme",
    description: "Browse photo galleries and blog posts by themes (tags).",
    url: "https://tomokiota.com/en/tags",
    type: "website",
    locale: "en_US",
  },
};

export default async function Page() {
  const [blogTags, galleryTags] = await Promise.all([
    getBlogTags({ locale: "en" }),
    getGalleryTags({ locale: "en" }),
  ]);
  return (
    <div id="tag-lists-wrapper">
      <h1 id="tag-lists-title">All Tags</h1>
      <details className="tag-category">
        <summary className="tag-summary">Gallery</summary>
        <div id="tag-lists-contents">
          <ul id="tag-lists">
            {galleryTags.map((tag) => (
              <li key={tag}>
                <Link
                  className="tag-list-item"
                  href={`/en/gallery/tags/${tag}`}
                >
                  {tag}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </details>
      <details className="tag-category">
        <summary className="tag-summary">blog</summary>
        <div id="tag-lists-contents">
          <ul id="tag-lists">
            {blogTags.map((tag) => (
              <li key={tag}>
                <Link className="tag-list-item" href={`/en/tags/${tag}`}>
                  {tag}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </details>
    </div>
  );
}
