import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { getFilteredPosts } from "@/lib/blogFilter";
import { formattedDate } from "@/lib/date";

export const metadata: Metadata = {
  title: "旅の記録 - 旅カテゴリーの記事一覧",
  description:
    "太田智暉がこれまでに旅した場所の記録。移動と滞在の記録、旅の始まりと終わりを綴ったブログ記事の一覧です。",
  alternates: {
    canonical: "https://tomokiota.com/ja/travel",
    languages: {
      ja: "https://tomokiota.com/ja/travel",
      en: "https://tomokiota.com/en/travel",
    },
  },
  openGraph: {
    title: "旅の記録 - 旅カテゴリーの記事一覧",
    description:
      "移動と滞在の記録、旅の始まりと終わりを綴ったブログ記事の一覧です。",
    url: "https://tomokiota.com/ja/travel",
    type: "website",
    locale: "ja_JP",
  },
};

export default async function Page() {
  const posts = await getFilteredPosts({
    dateOrder: "desc",
    locale: "ja",
    category: "travel",
  });
  return (
    <article
      className="markdown flex flex-col justify-center items-center"
      style={{ position: "relative" }}
    >
      {posts.map((post) => (
        <Fragment key={post.slug}>
          <h1>{post.frontmatter.title}</h1>
          <Link href={`/ja/blogs/${post.slug}`}>
            {formattedDate(post.frontmatter.date)}
          </Link>
        </Fragment>
      ))}
    </article>
  );
}
