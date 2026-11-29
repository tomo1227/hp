"use client";

import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

type ButtonBaseProps = {
  /** primary: 瑠璃地・白文字（主要アクション 1 画面 1 つ）/ secondary: 紙地 + 1px 罫 / ghost: 透過 */
  variant?: ButtonVariant;
  /** sm 32px / md 40px / lg 48px */
  size?: ButtonSize;
  /** aria-busy とスピナーを表示する。二重送信防止は呼び出し側で行う */
  loading?: boolean;
  children: ReactNode;
};

type ButtonAsButton = ButtonBaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    as?: "button";
  };

type ButtonAsAnchor = ButtonBaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    as: "a";
    href: string;
  };

export type ButtonProps = ButtonAsButton | ButtonAsAnchor;

function buttonClass(
  variant: ButtonVariant,
  size: ButtonSize,
  className?: string,
) {
  return ["ds-btn", `ds-btn--${variant}`, `ds-btn--${size}`, className]
    .filter(Boolean)
    .join(" ");
}

/** アイコンのみのボタンは必ず aria-label を付けること */
export function Button(props: ButtonProps) {
  if (props.as === "a") {
    const {
      variant = "primary",
      size = "md",
      loading = false,
      className,
      children,
      ...rest
    } = props;

    return (
      <a
        className={buttonClass(variant, size, className)}
        aria-busy={loading || undefined}
        {...rest}
      >
        {children}
      </a>
    );
  }

  const {
    variant = "primary",
    size = "md",
    loading = false,
    className,
    children,
    type,
    disabled,
    ...rest
  } = props;

  return (
    <button
      type={type ?? "button"}
      className={buttonClass(variant, size, className)}
      aria-busy={loading || undefined}
      disabled={disabled}
      {...rest}
    >
      <span className="ds-btn-spinner" aria-hidden="true" />
      {children}
    </button>
  );
}
