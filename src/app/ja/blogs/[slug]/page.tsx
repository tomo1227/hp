import { jaModel, Parser } from "budoux";
import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import { BlogBookmarkButton } from "@/components/features/blogBookmarks";
import BlogShareButtons from "@/components/features/blogShareButtons";
import { Paid } from "@/components/features/mdxComponents/paid";
import { getFilteredPosts, getPostBySlug } from "@/lib/blogFilter";
import { formattedDate, getJstYear } from "@/lib/date";
import { jsonLdStringify } from "@/lib/jsonLd";
import { jaTranslate } from "@/lib/translator";

const parser = new Parser(jaModel);

export async function generateStaticParams() {
  const posts = await getFilteredPosts({
    dateOrder: "desc",
    locale: "ja",
  });
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata(
  {
    params,
  }: {
    params: Promise<{ slug: string }>;
  },
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const slug = (await params).slug;
  const { frontmatter } = await getPostBySlug(slug, "ja");
  const parentMetadata = await parent;
  const parentTitle =
    typeof parentMetadata.title === "string" ? parentMetadata.title : undefined;
  const parentDescription = parentMetadata.description ?? undefined;
  const previousOgpImages = parentMetadata.openGraph?.images || [];
  const previousTwitterImages = parentMetadata.twitter?.images || [];
  const canonicalUrl = `https://tomokiota.com/ja/blogs/${slug}`;
  const alternateEnUrl = `https://tomokiota.com/en/blogs/${slug}`;

  return {
    title: frontmatter.title || parentTitle,
    description: frontmatter.description || parentDescription,
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title: frontmatter.title || parentTitle,
      description: frontmatter.description || parentDescription,
      publishedTime: frontmatter.date,
      authors: ["Tomoki Ota"],
      tags: frontmatter.tags,
      locale: "ja_JP",
      images: frontmatter.ogpImage
        ? `${frontmatter.ogpImage}`
        : previousOgpImages,
    },
    twitter: {
      images: frontmatter.ogpImage
        ? `${frontmatter.ogpImage}`
        : previousTwitterImages,
    },
    alternates: {
      canonical: canonicalUrl,
      languages: {
        ja: canonicalUrl,
        en: alternateEnUrl,
      },
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const slug = (await params).slug;
  const { frontmatter } = await getPostBySlug(slug, "ja");
  const year = getJstYear(frontmatter.date);
  const Component = require(`@/_posts/ja/(${year})/${slug}.mdx`).default;
  const splittedTitle = parser.parse(frontmatter.title);
  const canonicalUrl = `https://tomokiota.com/ja/blogs/${slug}`;
  const shareText = frontmatter.title || "tomokiota.com";
  const isFullPaid = frontmatter.paid === "full";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: frontmatter.title,
    description: frontmatter.description,
    image: frontmatter.ogpImage ? frontmatter.ogpImage.toString() : undefined,
    datePublished: frontmatter.date,
    dateModified: frontmatter.date,
    inLanguage: "ja",
    url: canonicalUrl,
    author: {
      "@type": "Person",
      name: "Tomoki Ota",
      url: "https://tomokiota.com/",
    },
    publisher: {
      "@type": "Person",
      name: "Tomoki Ota",
      url: "https://tomokiota.com/",
    },
    keywords: frontmatter.tags?.join(", "),
    mainEntityOfPage: canonicalUrl,
  };
  return (
    <div id="blog-wrapper">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD is sanitized (no `<`) and built from trusted content
        dangerouslySetInnerHTML={{ __html: jsonLdStringify(jsonLd) }}
      />
      <div id="blog-info">
        <h1 id="blog-title">
          {splittedTitle.map((word) => (
            <span key={word}>{word}</span>
          ))}
        </h1>
        <ul id="blog-tag-lists">
          {frontmatter.tags.map((tag) => (
            <li id="blog-tag" key={tag}>
              <Link id="blog-tag-link" href={`/ja/tags/${tag}`}>
                {jaTranslate(tag)}
              </Link>
            </li>
          ))}
        </ul>
        <div className="blog-info-row">
          <div id="blog-date-wrapper">
            <time id="blog-date">{formattedDate(frontmatter.date)}</time>
          </div>
          <BlogBookmarkButton
            item={{
              slug,
              title: frontmatter.title,
              date: frontmatter.date,
              locale: "ja",
            }}
            locale="ja"
          />
        </div>
      </div>
      <article id="blog-content" className="markdown">
        {isFullPaid ? (
          <>
            {frontmatter.description && (
              <p className="paid-summary">{frontmatter.description}</p>
            )}
            <Paid locale="ja" />
          </>
        ) : (
          <Component />
        )}
      </article>
      <div id="blog-footer">
        <section id="blog-share">
          <h2 className="blog-section-title">シェア</h2>
          <BlogShareButtons url={canonicalUrl} title={shareText} locale="ja" />
        </section>
      </div>
    </div>
  );
}
