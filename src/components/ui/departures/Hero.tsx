/**
 * Hero — 旅の発車標ホール。
 * 「/」だけの世界: 暗い発車標のホールに、撮った旅が「到着済みの列車」として並ぶ。
 *
 * 責務（Motion Architecture）:
 * - GSAP     : 入場（時刻→行先→状態の順に浮かび上がる）とタイトルの文字演出
 * - CSS      : hover / 軽量トランジション
 * - canvas2d : 粒子（Particles）
 * - React    : 状態・イベント・フォーカス
 */
"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { Board, type BoardRow } from "./Board";
import { Particles } from "./Particles";

type HeroProps = {
  rows: BoardRow[];
  title: string;
  kicker?: string;
  image: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
};

export function Hero({ rows, title, kicker, image }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // タイトルの文字分解（RockSalt の手書きが文字ごとに点灯する）
      const titleEl = root.querySelector("[data-hero-title]");
      if (titleEl) {
        const text = titleEl.textContent ?? "";
        titleEl.textContent = "";
        const frag = document.createDocumentFragment();
        for (const ch of text) {
          const span = document.createElement("span");
          span.textContent = ch;
          span.className = "hero__char";
          frag.appendChild(span);
        }
        titleEl.appendChild(frag);
        gsap.from(".hero__char", {
          opacity: 0,
          y: 24,
          rotate: -8,
          stagger: 0.06,
          duration: 0.8,
          ease: "back.out(1.6)",
        });
      }

      // 行先表示がスッと浮かぶ（順番に）
      gsap.from("[data-hero-board] .board-row", {
        opacity: 0,
        y: 14,
        stagger: 0.07,
        delay: 0.4,
        duration: 0.7,
      });

      // きっぷの写真が枠から立ち上がる
      gsap.from("[data-hero-ticket]", {
        opacity: 0,
        y: 20,
        delay: 0.2,
        duration: 0.9,
        ease: "power2.out",
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      className="hero"
      aria-label="旅の発車標。撮った旅の一覧"
    >
      <div className="hero__stage">
        <Particles className="hero__particles" density={0.7} />
        <div className="hero__inner">
          <p className="hero__kicker">{kicker}</p>
          <h2 className="hero__title" data-hero-title>
            {title}
          </h2>
          <div className="hero__body">
            <div className="hero__board" data-hero-board>
              <Board rows={rows} />
            </div>
            <div className="hero__ticket">
              <a
                data-hero-ticket
                data-magnetic
                data-cursor-label="GALLERY"
                href="/ja/gallery"
                className="hero__ticket-link"
                aria-label="ギャラリーを見る"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  className="hero__ticket-img"
                  priority
                />
                <span className="hero__ticket-caption">旅の記録を開く</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
