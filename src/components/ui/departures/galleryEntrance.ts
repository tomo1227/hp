"use client";

/**
 * ギャラリーのきっぷエントランス。
 * - 初回マウント時に一度だけ発火（列変更・ページ遷移では再発火しない）
 * - cards-container に data-entrance="ready" が付いたときだけアニメーションする
 * - prefers-reduced-motion では gsap を使わず CSS 既定のまま表示
 */
import { gsap } from "@/lib/gsap";

const REDUCED = "(prefers-reduced-motion: reduce)";

export function initGalleryTicketEntrance(
  root: HTMLElement | null,
): (() => void) | undefined {
  if (!root) return undefined;
  if (window.matchMedia(REDUCED).matches) return undefined;

  const board = root.querySelector<HTMLElement>('[data-entrance="ready"]');
  if (!board) return undefined;

  const tickets = board.querySelectorAll<HTMLElement>(".ds-phototicket");
  const counter = board.querySelector<HTMLElement>("[data-entrance-counter]");
  const targets = tickets.length ? Array.from(tickets) : [];
  if (!targets.length) return undefined;

  const fromVars = {
    autoAlpha: 0,
    y: 22,
    rotate: (i: number) => (i % 2 === 0 ? -1.1 : 1.1),
    transformOrigin: "50% 100%",
  };

  gsap.set(targets, fromVars);
  const ctx = gsap.context(() => {
    gsap.to(targets, {
      autoAlpha: 1,
      y: 0,
      rotate: 0,
      duration: 0.65,
      ease: "power2.out",
      stagger: { each: 0.014, grid: "auto", from: "start" },
      delay: 0.05,
      onComplete: () => {
        board.removeAttribute("data-entrance");
        if (counter) counter.removeAttribute("aria-hidden");
        gsap.set(targets, { clearProps: "all" });
      },
    });
  }, root);

  return () => ctx.revert();
}
