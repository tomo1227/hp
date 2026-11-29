"use client";

type SpinnerSize = "sm" | "md" | "lg";

type SpinnerProps = {
  /** 必須。role="status" の中に sr-only で読み上げる */
  label: string;
  /** sm 16px / md 24px / lg 32px（ページ遷移用）。ボタン内は Button loading を使う */
  size?: SpinnerSize;
};

export function Spinner({ label, size = "md" }: SpinnerProps) {
  return (
    <span role="status">
      <span className={`ds-spinner ds-spinner--${size}`} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}
