import fs from "node:fs";
import path, { join } from "node:path";
import matter from "gray-matter";
import { cache } from "react";
import type Category from "@/types/category";
import type { Frontmatter } from "@/types/frontmatter";
import type Locale from "@/types/locale";
import { getJstTimestamp } from "./date";
import { jaTranslate } from "./translator";

type dateOrder = "desc" | "asc";

type GalleryFilterOption = {
  dateOrder?: dateOrder;
  locale?: Locale;
  category?: Category;
  tag?: string;
  country?: string;
  timezone?: string;
  city?: string;
  region?: string;
};

type TagFilterOptions = {
  dateOrder?: dateOrder;
  locale?: Locale;
  category?: Category;
  country?: string;
  timezone?: string;
  city?: string;
  region?: string;
};

type CountryFilterOptions = {
  dateOrder?: dateOrder;
  locale?: Locale;
  category?: Category;
  tag?: string;
  timezone?: string;
  city?: string;
  region?: string;
};

type RegionFilterOptions = {
  dateOrder?: dateOrder;
  locale?: Locale;
  category?: Category;
  tag?: string;
  country?: string;
  timezone?: string;
  city?: string;
};

const galleryBaseDir = (locale: Locale = "ja") =>
  join(process.cwd(), "src/_galleries/", locale);

function getAllMdxFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  return entries.flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return getAllMdxFiles(fullPath);
    }
    if (entry.isFile() && entry.name.endsWith(".mdx")) {
      return fullPath;
    }
    return [];
  });
}

const getAllGalleries = cache(
  async ({ locale = "ja" }: GalleryFilterOption = {}) => {
    const baseDir = galleryBaseDir(locale);
    const filePathList = getAllMdxFiles(baseDir);

    const contentsPromise = filePathList.map(async (fullPath) => {
      const file = fs.readFileSync(fullPath, "utf8");
      const { data, content } = matter(file);
      const slug = path.basename(fullPath, ".mdx");

      return {
        frontmatter: data as Frontmatter,
        slug,
        content,
      };
    });
    const contents = await Promise.all(contentsPromise);
    return contents;
  },
);
export const getFilteredPosts = cache(
  async ({
    dateOrder = "desc",
    locale = "ja",
    category,
    tag,
    country,
    timezone,
    city,
    region,
  }: GalleryFilterOption = {}) => {
    const contents = await getAllGalleries({ locale });

    const filteredContents = contents.filter(({ frontmatter }) => {
      const matchesTag = tag ? frontmatter.tags?.includes(tag) : true;
      const matchesCategory = category
        ? frontmatter.category === category
        : true;
      const matchesCountry = country ? frontmatter.country === country : true;
      const matchesTimezone = timezone
        ? frontmatter.timezone === timezone
        : true;
      const matchesCity = city ? frontmatter.city === city : true;
      const matchesRegion = region ? frontmatter.region === region : true;
      return (
        matchesTag &&
        matchesCategory &&
        matchesCountry &&
        matchesTimezone &&
        matchesCity &&
        matchesRegion
      );
    });

    const stampedContents = filteredContents.map((post) => ({
      post,
      timestamp: getJstTimestamp(post.frontmatter.date),
    }));
    const sortedContents = stampedContents
      .sort((a, b) =>
        dateOrder === "asc"
          ? a.timestamp - b.timestamp
          : b.timestamp - a.timestamp,
      )
      .map(({ post }) => post);

    return sortedContents;
  },
);

export const getPostBySlug = cache(
  async (slug: string, locale: Locale = "ja") => {
    const fullPath = searchMDfile(slug, locale);
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data } = matter(fileContents);
    return {
      frontmatter: data as Frontmatter,
    };
  },
);

const searchMDfile = (slug: string, locale: Locale = "ja") => {
  const baseDir = galleryBaseDir(locale);
  const categories = fs.readdirSync(baseDir);

  for (const category of categories) {
    const filePath = path.join(baseDir, category, `${slug}.mdx`);
    if (fs.existsSync(filePath)) {
      return filePath;
    }
  }

  throw new Error(`File not found: ${slug}.mdx in ${baseDir}`);
};

export const getTags = cache(
  async ({
    dateOrder = "desc",
    locale = "ja",
    category,
    country,
    timezone,
    city,
    region,
  }: TagFilterOptions = {}) => {
    const posts = await getFilteredPosts({
      dateOrder: dateOrder,
      locale: locale,
      category: category,
      country: country,
      timezone: timezone,
      city: city,
      region: region,
    });
    const tags = posts.flatMap((post) => post.frontmatter.tags || []);
    // 日本語ロケールでは翻訳後の表示名でソートする
    const uniqueTags = [...new Set(tags.filter((tag) => tag))].sort((a, b) =>
      locale === "ja"
        ? jaTranslate(a).localeCompare(jaTranslate(b), "ja", {
            sensitivity: "base",
          })
        : a.localeCompare(b),
    );

    return uniqueTags;
  },
);

export const getCountries = cache(
  async ({
    dateOrder = "desc",
    locale = "ja",
    category,
    tag,
    timezone,
    city,
    region,
  }: CountryFilterOptions = {}) => {
    const posts = await getFilteredPosts({
      dateOrder: dateOrder,
      locale: locale,
      category: category,
      tag: tag,
      timezone: timezone,
      city: city,
      region: region,
    });
    const countries = posts.flatMap((post) =>
      post.frontmatter.country ? [post.frontmatter.country] : [],
    );
    // 最後にアルファベット順に並べている
    const uniqueCountries = [
      ...new Set(countries.filter((country) => country)),
    ].sort((a, b) => a.localeCompare(b));

    return uniqueCountries;
  },
);

export const getRegions = cache(
  async ({
    dateOrder = "desc",
    locale = "ja",
    category,
    tag,
    country,
    timezone,
    city,
  }: RegionFilterOptions = {}) => {
    const posts = await getFilteredPosts({
      dateOrder,
      locale,
      category,
      tag,
      country,
      timezone,
      city,
    });
    const regions = posts.flatMap((post) =>
      post.frontmatter.region ? [post.frontmatter.region] : [],
    );

    return [...new Set(regions)].sort((a, b) => a.localeCompare(b));
  },
);
