"use client";

import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from "react";

type CardBaseProps = HTMLAttributes<HTMLElement> & {
  /** hover で罫と文字が瑠璃に変わる（影・スケールは使わない） */
  interactive?: boolean;
  children: ReactNode;
};

type CardAsDiv = CardBaseProps & { as?: "div" };
type CardAsAnchor = CardBaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    as: "a";
    href: string;
  };

export type CardProps = CardAsDiv | CardAsAnchor;

function cardClass(interactive: boolean, className?: string) {
  return [
    "ds-card",
    interactive ? "ds-card--interactive" : undefined,
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

/** 全体をリンクにするときは as="a" を使う */
export function Card(props: CardProps) {
  const { interactive = false, className, children, ...rest } = props;

  if (props.as === "a") {
    return (
      <a className={cardClass(interactive, className)} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <div
      className={cardClass(interactive, className)}
      {...(rest as HTMLAttributes<HTMLDivElement>)}
    >
      {children}
    </div>
  );
}
