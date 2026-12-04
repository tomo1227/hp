import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import { BlogBookmarkButton } from "@/components/features/blogBookmarks";
import BlogShareButtons from "@/components/features/blogShareButtons";
import { Paid } from "@/components/features/mdxComponents/paid";
import { getFilteredPosts, getPostBySlug } from "@/lib/blogFilter";
import { formattedDateEn, getJstYear } from "@/lib/date";
import { jsonLdStringify } from "@/lib/jsonLd";
export async function generateStaticParams() {
  const posts = await getFilteredPosts({ dateOrder: "desc", locale: "en" });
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
  const { frontmatter } = await getPostBySlug(slug, "en");
  const parentMetadata = await parent;
  const parentTitle =
    typeof parentMetadata.title === "string" ? parentMetadata.title : undefined;
  const parentDescription = parentMetadata.description ?? undefined;
  const previousOgpImages = parentMetadata.openGraph?.images || [];
  const previousTwitterImages = parentMetadata.twitter?.images || [];
  const canonicalUrl = `https://tomokiota.com/en/blogs/${slug}`;
  const alternateJaUrl = `https://tomokiota.com/ja/blogs/${slug}`;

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
      locale: "en_US",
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
        en: canonicalUrl,
        ja: alternateJaUrl,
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
  const { frontmatter } = await getPostBySlug(slug, "en");
  const year = getJstYear(frontmatter.date);
  const Component = require(`@/_posts/en/(${year})/${slug}.mdx`).default;
  const canonicalUrl = `https://tomokiota.com/en/blogs/${slug}`;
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
    inLanguage: "en",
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
        <h1 id="blog-title">{frontmatter.title}</h1>
        <ul id="blog-tag-lists">
          {frontmatter.tags.map((tag) => (
            <li id="blog-tag" key={tag}>
              <Link id="blog-tag-link" href={`/en/tags/${tag}`}>
                {tag}
              </Link>
            </li>
          ))}
        </ul>
        <div className="blog-info-row">
          <div id="blog-date-wrapper">
            <time id="blog-date">{formattedDateEn(frontmatter.date)}</time>
          </div>
          <BlogBookmarkButton
            item={{
              slug,
              title: frontmatter.title,
              date: frontmatter.date,
              locale: "en",
            }}
            locale="en"
          />
        </div>
      </div>
      <article id="blog-content" className="markdown">
        {isFullPaid ? (
          <>
            {frontmatter.description && (
              <p className="paid-summary">{frontmatter.description}</p>
            )}
            <Paid locale="en" />
          </>
        ) : (
          <Component />
        )}
      </article>
      <div id="blog-footer">
        <section id="blog-share">
          <h2 className="blog-section-title">Share</h2>
          <BlogShareButtons url={canonicalUrl} title={shareText} locale="en" />
        </section>
      </div>
    </div>
  );
}
