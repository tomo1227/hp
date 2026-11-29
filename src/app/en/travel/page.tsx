import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { getFilteredPosts } from "../../../lib/blogFilter";
import { formattedDate } from "../../../lib/date";

export const metadata: Metadata = {
  title: "Travel Logs - Blog Posts in the Travel Category",
  description:
    "Records of the places Tomoki Ota has traveled. A list of blog posts about journeys, movement, and time spent on the road.",
  alternates: {
    canonical: "https://tomokiota.com/en/travel",
    languages: {
      en: "https://tomokiota.com/en/travel",
      ja: "https://tomokiota.com/ja/travel",
    },
  },
  openGraph: {
    title: "Travel Logs - Blog Posts in the Travel Category",
    description:
      "A list of blog posts about journeys, movement, and time spent on the road.",
    url: "https://tomokiota.com/en/travel",
    type: "website",
    locale: "en_US",
  },
};

export default async function Page() {
  const posts = await getFilteredPosts({
    dateOrder: "desc",
    locale: "en",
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
          <Link href={`/en/blogs/${post.slug}`}>
            {formattedDate(post.frontmatter.date)}
          </Link>
        </Fragment>
      ))}
    </article>
  );
}
