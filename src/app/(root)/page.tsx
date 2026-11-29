import localFont from "next/font/local";
import type { BoardRow } from "@/components/ui/departures/Board";
import { Hero } from "@/components/ui/departures/Hero";

const rockSaltFont = localFont({
  display: "swap",
  src: "../fonts/RockSalt-Regular.woff",
  weight: "400",
});

type HeroEntry = {
  dest: string;
  time: string;
};

// 実在の旅（gallery の frontmatter）から選んだ到着済みの列車。
// 時刻は投稿の JST 時刻。サーバーで確定させて渡す（hydration mismatch なし）。
const HERO_ENTRIES: HeroEntry[] = [
  { dest: "美山かやぶきの里", time: "13:14" },
  { dest: "天橋立", time: "09:54" },
  { dest: "城南宮 しだれ梅と椿まつり", time: "09:05" },
  { dest: "賀名生梅林", time: "16:36" },
  { dest: "いなべ市梅林公園", time: "11:28" },
  { dest: "神戸港ウィークエンド花火", time: "18:10" },
  { dest: "グアダラハラ", time: "12:34" },
  { dest: "グアナファト1日目", time: "09:27" },
  { dest: "グアナファト ドローン", time: "10:27" },
  { dest: "ジャイサメール", time: "15:01" },
  { dest: "パナマシティ", time: "01:43" },
];

const heroRows: BoardRow[] = HERO_ENTRIES.map((entry) => ({
  time: entry.time,
  dest: entry.dest,
  status: "到着",
}));

export default function Page() {
  return (
    <div className="flex items-center justify-items-center min-h-screen">
      <main className="flex flex-col justify-center items-center pb-10 w-full">
        <h2
          className={`${rockSaltFont.className} pb-8 text-4xl max-md:text-3xl text-ink`}
        >
          Tomoki Ota
        </h2>
        <Hero
          rows={heroRows}
          title="Tomoki Ota"
          kicker="旅と写真の記録"
          image={{
            src: "https://d9h1q21gc2t6n.cloudfront.net/travel/083A6269.jpg",
            alt: "top-page-jpg",
            width: 1500,
            height: 1500,
          }}
        />
      </main>
    </div>
  );
}
