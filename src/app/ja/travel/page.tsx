import { Board } from "@/components/ui/departures/Board";
import { getFilteredPosts } from "@/lib/blogFilter";
import { formattedDate } from "@/lib/date";

export default async function Page() {
  const posts = await getFilteredPosts({
    dateOrder: "desc",
    locale: "ja",
    category: "travel",
  });
  const rows = posts.map((post) => {
    const fm = post.frontmatter;
    const place = [fm.city, fm.region, fm.country].filter(Boolean).join(" / ");
    return {
      time: formattedDate(fm.date),
      dest: fm.title,
      status: place || "—",
      href: `/ja/blogs/${post.slug}`,
      ariaLabel: `${fm.title}（${formattedDate(fm.date)}）の旅行記を読む`,
    };
  });
  return (
    <section className="travel-board" aria-label="旅行記一覧">
      <Board rows={rows} heading="TRAVEL LOG" />
    </section>
  );
}
