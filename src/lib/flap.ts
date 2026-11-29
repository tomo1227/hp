/**
 * 文字の分割とスクランブル — 発車標の文字セル操作。
 * SplitText/ScrambleText は Club（未ライセンス）のため手実装。
 * - splitChars: 要素内の文字を span に分割（splitChars を unmount 時に復元）
 * - restoreChars: 元テキストへ戻す
 * - scrambleTo: 文字列をフリップしながら別文字列へ滑らかに遷移
 */
export interface Split {
  chars: HTMLElement[];
  restore: () => void;
}

/** 空白は保持し、それ以外を1文字1spanへ。Accessibility: aria-label に原文を残す */
export function splitChars(el: HTMLElement): Split {
  const original = el.textContent ?? "";
  const chars: HTMLElement[] = [];
  const frag = document.createDocumentFragment();
  for (const ch of original) {
    if (ch === " " || ch === "\u3000") {
      const space = document.createElement("span");
      space.textContent = ch;
      frag.appendChild(space);
      continue;
    }
    const span = document.createElement("span");
    span.textContent = ch;
    span.setAttribute("aria-hidden", "true");
    span.style.display = "inline-block";
    chars.push(span);
    frag.appendChild(span);
  }
  el.setAttribute("aria-label", original);
  el.textContent = "";
  el.appendChild(frag);
  return {
    chars,
    restore: () => {
      el.textContent = original;
      el.removeAttribute("aria-label");
    },
  };
}

const FLAP_GLYPHS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ABCDEFGHIJKLMabcdefghijklm";

/** 1要素のテキストを、フリップを装いながら target へ遷移させる */
export function scrambleTo(el: HTMLElement, target: string, ms = 700) {
  const from = el.textContent ?? "";
  const len = Math.max(from.length, target.length);
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / ms);
    let out = "";
    for (let i = 0; i < len; i++) {
      const reveal = i / len;
      // 左から順に確定していく（発車標のフラップが順に止まる）
      if (t >= reveal + 0.15 || t === 1) {
        out += target[i] ?? "";
      } else if (t > reveal - 0.15) {
        out +=
          target[i] === " "
            ? " "
            : FLAP_GLYPHS[(Math.random() * FLAP_GLYPHS.length) | 0];
      } else {
        out += from[i] ?? target[i] ?? "";
      }
    }
    el.textContent = out;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** ホバーで元へ戻す用の逆再生 */
export function scrambleBack(el: HTMLElement, original: string, ms = 500) {
  scrambleTo(el, original, ms);
}
