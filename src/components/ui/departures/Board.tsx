/**
 * 発車標 — ページ内の行を表示するボード。1行1フラップ。
 * - 文字は GeistMono（時刻/データの計測用書体として正当）
 * - 行き先は font-display（Zen Antique）
 * - フォーカス可能、role="list"
 */
"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

export interface BoardRow {
  time: string;
  dest: string;
  status: string;
  /** 行リンク先（指定時のみ Link になる） */
  href?: string;
  /** スクリーンリーダー向けの行ラベル（href 指定時は推奨） */
  ariaLabel?: string;
}

interface Props {
  rows: BoardRow[];
  /** 発車標のタイトル（例: "GALLERY"） */
  heading?: string;
  className?: string;
}

export function Board({ rows, heading, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  // 1行ずつフリップイン（手実装スクランブル、Club プラグイン不使用）
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cells = Array.from(
      root.querySelectorAll<HTMLElement>("[data-board-dest]"),
    );
    const timers: number[] = [];
    cells.forEach((cell, i) => {
      const target = cell.dataset.boardDest ?? "";
      const start = window.setTimeout(
        () => {
          scrambleCell(cell, target, 520);
        },
        220 + i * 110,
      );
      timers.push(start);
    });
    return () => {
      for (const t of timers) window.clearTimeout(t);
    };
  }, []);

  return (
    <div ref={ref} className={`board ${className ?? ""}`}>
      {heading ? (
        <div className="board__heading" aria-hidden="true">
          {heading}
        </div>
      ) : null}
      {rows.map((r) => (
        <Link
          className="board-row board-row--link"
          key={`${r.time}-${r.dest}-${r.href ?? ""}`}
          href={r.href ?? "#"}
          aria-label={r.ariaLabel}
        >
          <span className="board-row__time">{r.time}</span>
          <span className="board-row__dest" data-board-dest={r.dest}>
            {r.dest}
          </span>
          <span className="board-row__status">{r.status}</span>
        </Link>
      ))}
    </div>
  );
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function scrambleCell(el: HTMLElement, target: string, ms: number) {
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / ms);
    let out = "";
    for (let i = 0; i < target.length; i++) {
      const reveal = i / Math.max(1, target.length);
      if (t >= reveal + 0.2 || t === 1) {
        out += target[i];
      } else {
        out +=
          target[i] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
    }
    el.textContent = out;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
