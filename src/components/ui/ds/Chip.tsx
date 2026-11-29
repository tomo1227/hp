"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

type ChipProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** 瑠璃地・白文字で選択状態を表す。色だけに頼らず aria-pressed も持つ */
  selected?: boolean;
  /** クリックできるフィルタは interactive を付ける（内部は native button） */
  interactive?: boolean;
  children: ReactNode;
};

/** タグ・フィルタの選択 UI */
export function Chip({
  selected = false,
  interactive = false,
  type,
  className,
  children,
  ...rest
}: ChipProps) {
  if (!interactive) {
    return (
      <span className={chipClass(selected, interactive, className)}>
        {children}
      </span>
    );
  }

  return (
    <button
      type={type ?? "button"}
      className={chipClass(selected, interactive, className)}
      aria-pressed={selected}
      {...rest}
    >
      {children}
    </button>
  );
}

function chipClass(
  selected: boolean,
  interactive: boolean,
  className?: string,
) {
  return [
    "ds-chip",
    selected ? "ds-chip--selected" : undefined,
    interactive ? "ds-chip--interactive" : undefined,
    className,
  ]
    .filter(Boolean)
    .join(" ");
}
