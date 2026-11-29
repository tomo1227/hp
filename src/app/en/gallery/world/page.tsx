import type { Metadata } from "next";
import Link from "next/link";
import WorldCountryPanel from "@/components/features/worldCountryPanel";
import WorldMap from "@/components/ui/worldMap";
import { getFilteredPosts } from "@/lib/galleryFilter";

const japanPrefectures = new Set([
  "Hokkaido",
  "Aomori",
  "Iwate",
  "Miyagi",
  "Akita",
  "Yamagata",
  "Fukushima",
  "Ibaraki",
  "Tochigi",
  "Gunma",
  "Saitama",
  "Chiba",
  "Tokyo",
  "Kanagawa",
  "Niigata",
  "Toyama",
  "Ishikawa",
  "Fukui",
  "Yamanashi",
  "Nagano",
  "Gifu",
  "Shizuoka",
  "Aichi",
  "Mie",
  "Shiga",
  "Kyoto",
  "Osaka",
  "Hyogo",
  "Nara",
  "Wakayama",
  "Tottori",
  "Shimane",
  "Okayama",
  "Hiroshima",
  "Yamaguchi",
  "Tokushima",
  "Kagawa",
  "Ehime",
  "Kochi",
  "Fukuoka",
  "Saga",
  "Nagasaki",
  "Kumamoto",
  "Oita",
  "Miyazaki",
  "Kagoshima",
  "Okinawa",
]);

export const metadata: Metadata = {
  title: "World Gallery - Explore Photos by Country and Region",
  description:
    "Photo galleries organized by country and region visited by Tomoki Ota. Select a country on the world map to browse photos taken in that place.",
  alternates: {
    canonical: "https://tomokiota.com/en/gallery/world",
    languages: {
      en: "https://tomokiota.com/en/gallery/world",
      ja: "https://tomokiota.com/ja/gallery/world",
    },
  },
  openGraph: {
    title: "World Gallery - Explore Photos by Country and Region",
    description:
      "Select a country on the world map to browse photos taken in that place.",
    url: "https://tomokiota.com/en/gallery/world",
    type: "website",
    locale: "en_US",
  },
};

export default async function Page() {
  const galleries = await getFilteredPosts({ locale: "en", dateOrder: "desc" });
  const countryCounts = galleries.reduce<Record<string, number>>(
    (acc, gallery) => {
      const country = gallery.frontmatter.country;
      if (!country) return acc;
      acc[country] = (acc[country] ?? 0) + 1;
      return acc;
    },
    {},
  );
  const countries = Object.keys(countryCounts).sort((a, b) =>
    a.localeCompare(b),
  );
  const topCountries = countries
    .map((country) => ({
      country,
      count: countryCounts[country] ?? 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
  const totalCountries = countries.length;
  const totalGalleries = galleries.length;
  const prefectureCounts = galleries.reduce<Record<string, number>>(
    (acc, gallery) => {
      if (gallery.frontmatter.country !== "Japan") return acc;
      const region = gallery.frontmatter.region;
      if (!region || !japanPrefectures.has(region)) return acc;
      acc[region] = (acc[region] ?? 0) + 1;
      return acc;
    },
    {},
  );
  const topPrefectures = Object.entries(prefectureCounts)
    .map(([prefecture, count]) => ({ prefecture, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const labels = {
    title: "World Gallery",
    lead: "Pick a country from the map to jump into its travel stories. Richer color means more posts, and the top list gives you quick routes to popular destinations.",
    stats: {
      countries: "Countries Visited",
      galleries: "Galleries",
      top: "Top Countries",
      japanTop: "Top Japan Prefectures",
    },
    mapTitle: "World Map",
    mapHint:
      "Darker color means more posts. Click a country to open the gallery.",
    listTitle: "Country Index",
    listHint: "Select a country to view its gallery collection.",
    searchPlaceholder: "Search countries",
    empty: "No matching countries",
    countUnit: "posts",
  };

  return (
    <div className="world-gallery-page">
      <section className="world-hero">
        <div className="world-hero-glow" aria-hidden="true" />
        <div className="world-hero-content">
          <h1 className="world-title">{labels.title}</h1>
          <div className="world-stats">
            <div className="world-stat">
              <span className="world-stat-value">{totalCountries}</span>
              <span className="world-stat-label">{labels.stats.countries}</span>
            </div>
            <div className="world-stat">
              <span className="world-stat-value">{totalGalleries}</span>
              <span className="world-stat-label">{labels.stats.galleries}</span>
            </div>
          </div>
          <div className="world-top-blocks">
            <div className="world-top">
              <p className="world-top-title">{labels.stats.top}</p>
              <div className="world-top-list">
                {topCountries.map((item) => (
                  <Link
                    key={item.country}
                    href={`/en/gallery/world/${item.country}`}
                    className="world-top-chip"
                  >
                    <span className="world-top-name">{item.country}</span>
                    <span className="world-top-count">
                      {item.count} {labels.countUnit}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
            <div className="world-top">
              <p className="world-top-title">{labels.stats.japanTop}</p>
              <div className="world-top-list">
                {topPrefectures.map((item) => (
                  <Link
                    key={item.prefecture}
                    href={`/en/gallery/japan/${item.prefecture}`}
                    className="world-top-chip"
                  >
                    <span className="world-top-name">{item.prefecture}</span>
                    <span className="world-top-count">
                      {item.count} {labels.countUnit}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="world-layout">
        <div className="world-map-panel">
          <div className="world-map-header">
            <div>
              <p className="world-map-title">{labels.mapTitle}</p>
              <p className="world-map-hint">{labels.mapHint}</p>
            </div>
            <div className="world-map-legend">
              <span className="legend-dot level-1" />
              <span className="legend-label">1-2</span>
              <span className="legend-dot level-2" />
              <span className="legend-label">3-4</span>
              <span className="legend-dot level-3" />
              <span className="legend-label">5-7</span>
              <span className="legend-dot level-4" />
              <span className="legend-label">8+</span>
            </div>
          </div>
          <div className="world-map-container">
            <WorldMap
              locale="en"
              countries={countries}
              countryCounts={countryCounts}
              prefectureCounts={prefectureCounts}
            />
          </div>
        </div>
        <WorldCountryPanel
          locale="en"
          countries={countries}
          countryCounts={countryCounts}
          labels={{
            listTitle: labels.listTitle,
            listHint: labels.listHint,
            searchPlaceholder: labels.searchPlaceholder,
            empty: labels.empty,
            countUnit: labels.countUnit,
          }}
        />
      </section>
    </div>
  );
}
