/**
 * スクロール位置 — SPA 共通のスクロールY値を供給する。
 * GSAP にスクロール監視を任せず、rAF 1本で全画面共有する。
 * （各画面で onScroll リスナーを量産しないための分散）
 */
"use client";

import { useEffect, useState } from "react";

let y = 0;
const subs = new Set<(y: number) => void>();
let ticking = false;

function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    y = window.scrollY;
    ticking = false;
    for (const fn of subs) fn(y);
  });
}

/** 現在のスクロールY（非React文脈でも読める） */
export function getScrollY() {
  if (typeof window === "undefined") return 0;
  return y || window.scrollY;
}

/** スクロールYの購読。戻り値は解除関数 */
export function subscribeScroll(fn: (y: number) => void) {
  if (typeof window === "undefined") return () => {};
  if (subs.size === 0) {
    window.addEventListener("scroll", onScroll, { passive: true });
    y = window.scrollY;
  }
  subs.add(fn);
  fn(y);
  return () => {
    subs.delete(fn);
    if (subs.size === 0) window.removeEventListener("scroll", onScroll);
  };
}

/** React用フック: スクロールに連動して再描画が必要な最小限のUI専用 */
export function useScrollY(): number {
  const [value, setValue] = useState(0);
  useEffect(() => subscribeScroll(setValue), []);
  return value;
}
