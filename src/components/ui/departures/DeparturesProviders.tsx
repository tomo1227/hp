/**
 * DeparturesProviders — クライアント境界をまとめて1箇所で読み込む。
 * レイアウトはこれを置くだけ。SSR パフォーマンスのため dynamic import しない
 * （初回ペイントに必要: カーソルと改札は body 直下で fixed なのでレイアウト影響ゼロ）
 */
"use client";

import { Cursor } from "./Cursor";
import { GateTransition } from "./GateTransition";

export function DeparturesProviders() {
  return (
    <>
      <GateTransition />
      <Cursor />
    </>
  );
}
