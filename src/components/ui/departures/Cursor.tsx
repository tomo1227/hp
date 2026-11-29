/**
 * カーソル — 発車標ホールの探照灯。
 * - pointer: fine（マウス環境）のみ出現。タッチ環境では非表示
 * - 磁石: [data-magnetic] 要素に寄っていく
 * - ラベル: [data-cursor-label] で行先を示す（きっぷの行先欄）
 * - リンク/ボタンの focus でもリングを表示（キーボード操作の追随）
 */
"use client";

import { useEffect, useRef } from "react";

export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const dot = dotRef.current;
    if (!dot) return;
    const ring = root.querySelector<HTMLElement>(".cursor__ring");
    if (!ring) return;

    const pos = { x: -100, y: -100 };
    const dotPos = { ...pos };
    const ringPos = { ...pos };
    const label = root.querySelector<HTMLElement>(".cursor__label");
    let magnet: HTMLElement | null = null;
    let magnetBox: DOMRect | null = null;
    let raf = 0;

    const setLabel = (value: string | undefined) => {
      // 空ラベルで [data-label] を残留させない（リングが空のまま拡大する）
      if (label) label.textContent = value ?? "";
      if (value) root.dataset.label = value;
      else delete root.dataset.label;
    };

    const onMove = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      root.dataset.visible = "true";

      const target =
        (e.target as HTMLElement | null)?.closest<HTMLElement>(
          "[data-magnetic]",
        ) ?? null;
      if (target !== magnet) {
        magnet?.removeEventListener("pointerleave", onMagnetLeave);
        magnet = target;
        magnet?.addEventListener("pointerleave", onMagnetLeave);
        magnetBox = magnet?.getBoundingClientRect() ?? null;
        setLabel(magnet?.dataset.cursorLabel);
        root.dataset.magnet = magnet ? "true" : "false";
      }
    };

    const onMagnetLeave = () => {
      magnet = null;
      magnetBox = null;
      setLabel(undefined);
      root.dataset.magnet = "false";
    };

    const onLeaveWindow = () => {
      delete root.dataset.visible;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      // Tab フォーカスでもリングを表示（キーボード追随）
      if (e.key !== "Tab") return;
      const active = document.activeElement as HTMLElement | null;
      setLabel(active?.dataset?.cursorLabel);
    };

    const loop = () => {
      // ドットは素早く、リングは遅れて追う（まなざしの重さ）
      dotPos.x += (pos.x - dotPos.x) * 0.5;
      dotPos.y += (pos.y - dotPos.y) * 0.5;
      ringPos.x += (pos.x - ringPos.x) * 0.16;
      ringPos.y += (pos.y - ringPos.y) * 0.16;

      let rx = ringPos.x;
      let ry = ringPos.y;
      if (magnet && magnetBox) {
        // 磁石の中心へ吸われる
        const b = magnetBox;
        rx += (b.left + b.width / 2 - rx) * 0.35;
        ry += (b.top + b.height / 2 - ry) * 0.35;
      }
      dot.style.transform = `translate3d(${dotPos.x}px, ${dotPos.y}px, 0)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeaveWindow);
    window.addEventListener("keydown", onKeyDown);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener(
        "pointerleave",
        onLeaveWindow,
      );
      window.removeEventListener("keydown", onKeyDown);
      magnet?.removeEventListener("pointerleave", onMagnetLeave);
    };
  }, []);

  return (
    <div ref={ref} className="cursor" aria-hidden="true">
      <div className="cursor__ring">
        <span className="cursor__label" />
      </div>
      <div ref={dotRef} className="cursor__dot" />
    </div>
  );
}
