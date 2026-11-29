/**
 * 改札 — ページ遷移の幕。
 * - link クリックを拾い、Next.js の遷移に重ねて
 *   「改札を通る」演出（3枚のきっぷが流れて幕が閉じ→開く）を再生する
 * - 実遷移は Next.js に任せ、この幕は視覚のみ
 * - prefers-reduced-motion では即座に切替（幕は出さない）
 */
"use client";

import { useEffect, useRef } from "react";

const PANELS = 3;

export function GateTransition() {
  const ref = useRef<HTMLDivElement>(null);
  const panelsRef = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const panels = panelsRef.current.filter(Boolean);
    if (panels.length === 0) return;

    let animating = false;
    let raf = 0;

    const run = (dir: 1 | -1) => {
      if (animating) return;
      animating = true;
      root.dataset.open = "true";

      const start = performance.now();
      const closeMs = 420;
      const holdMs = 120;
      const openMs = 520;
      const total = closeMs + holdMs + openMs;

      const step = (now: number) => {
        const t = now - start;
        // exponential out に近い手実装イージング
        const ease = (p: number) => 1 - (1 - p) ** 3;

        if (t < closeMs) {
          const p = ease(t / closeMs);
          panels.forEach((el, i) => {
            const delay = i * 0.08;
            const local = Math.min(1, Math.max(0, (p - delay) / (1 - delay)));
            el.style.transform = `translateX(${dir * (1 - local) * 101}%)`;
          });
        } else if (t < closeMs + holdMs) {
          panels.forEach((el) => {
            el.style.transform = `translateX(${dir * 0}%)`;
          });
        } else if (t < total) {
          const p = ease((t - closeMs - holdMs) / openMs);
          panels.forEach((el, i) => {
            const delay = i * 0.08;
            const local = Math.min(1, Math.max(0, (p - delay) / (1 - delay)));
            el.style.transform = `translateX(${dir * local * 101}%)`;
          });
        } else {
          panels.forEach((el) => {
            el.style.transform = `translateX(${dir * 101}%)`;
          });
          delete root.dataset.open;
          animating = false;
          return;
        }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    const onClick = (e: MouseEvent) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const a = (e.target as HTMLElement | null)?.closest("a");
      if (!a) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || a.target === "_blank") return;
      if (a.origin !== window.location.origin) return;
      if (
        a.pathname === window.location.pathname &&
        a.search === window.location.search
      )
        return;
      // 同一パスへの遷移（ハッシュのみ）は幕を出さない
      run(1);
    };

    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      cancelAnimationFrame(raf);
    };
  }, []);

  const panels = ["a", "b", "c"];

  return (
    <div ref={ref} className="gate" aria-hidden="true">
      {panels.map((key, i) => (
        <div
          key={key}
          ref={(el) => {
            if (el) panelsRef.current[i] = el;
          }}
          className="gate__panel"
        />
      ))}
    </div>
  );
}
