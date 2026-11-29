import { Board } from "../../../components/ui/departures/Board";
import { getFilteredPosts } from "../../../lib/blogFilter";
import { formattedDate } from "../../../lib/date";

export default async function Page() {
  const posts = await getFilteredPosts({
    dateOrder: "desc",
    locale: "en",
    category: "travel",
  });
  const rows = posts.map((post) => {
    const fm = post.frontmatter;
    const place = [fm.city, fm.region, fm.country].filter(Boolean).join(" / ");
    return {
      time: formattedDate(fm.date),
      dest: fm.title,
      status: place || "—",
      href: `/en/blogs/${post.slug}`,
      ariaLabel: `Read the travel log: ${fm.title} (${formattedDate(fm.date)})`,
    };
  });
  return (
    <section className="travel-board" aria-label="Travel log">
      <Board rows={rows} heading="TRAVEL LOG" />
    </section>
  );
}
