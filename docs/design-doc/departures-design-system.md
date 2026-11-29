# DEPARTURES・デザインシステム

tomokiota.com の実験表現層「DEPARTURES — 発車標ときっぷ」の定義と利用方法です。

- トークン定義: [src/app/styles/route-note.css](/workspace/src/app/styles/route-note.css)（`DEPARTURES` セクション）
- プリミティブ: [src/app/styles/departures.css](/workspace/src/app/styles/departures.css)
- React コンポーネント: [src/components/ui/departures/](/workspace/src/components/ui/departures)
- 基盤デザインシステム: [ルートノート](route-note-design-system.md)

## ワールドの関係

- **基盤 = ルートノート**: トークンの一元管理（route-note.css `@theme`）と、通常ページ（ブログ・タグ・フォーム）の静かな読む画面。装飾は罫と余白だけで語る。
- **実験層 = DEPARTURES**: 「/」とギャラリーを**出発ロビー**として演出するワールド。夜の発車標ホール、点滅する発車標、ミシン目のきっぷ、改札の幕、探照灯のカーソルで構成する。

DEPARTURES はルートノートのトークンを借用して生まれる（紙は紙のまま、夜は板の闇に沈む）。単独のデザインシステムではなく、ルートノートの上に載る**表現の層**として扱う。

## デザイン方針

1. **到着済みの旅を語る** — 発車標に並ぶのは実在の旅（gallery frontmatter の JST 時刻）。演出は物語の装飾ではなく、記録そのものの見せ方。
2. **夜と紙の2枚の面** — 発車標ホール（`--color-board` の闇）と、きっぷの紙（`--color-ticket`）。ページの大半は紙のまま、hero とボードだけが闇に沈む。
3. **機構の動き** — 点滅は `steps(1)` の角い時間、きっぷの通過は `--ease-depart`（exponential out）の紙の軽さ、スクロール連動は `--ease-mechanical` の幾何学的な重さ。物理を混ぜない。
4. **1頁1要素の点滅** — `data-flicker="true"` は1ページに1要素まで。発車の瞬間だけ点滅させる。

## トークン

すべて [route-note.css](/workspace/src/app/styles/route-note.css) の `DEPARTURES` セクションで定義。生の HEX は書かず、必ず `var()` 経由で参照する。

### 発車標（ボード）の色

| トークン | 値 | 用途 |
| --- | --- | --- |
| `--color-board` | `#0B1420` | ボードの闇（硝子越しの発車標） |
| `--color-board-ink` | `#E8F0F6` | ボードの文字 |
| `--color-board-soft` | `#6F8296` | ボードの弱め文字（見出し等） |
| `--color-board-faint` | `#3B4A5C` | ボードの罫・縁の減光 |
| `--color-board-dot` | `#131F2E` | 消灯中のドット画素（フラップのセル地） |
| `--color-ga` | `#7FB069` | 深緑 — 発車表示（ゆき） |
| `--color-aqua` | `#6BC5C8` | 青緑 — 時刻・区間（〜） |
| `--color-cream` | `#F0EAD8` | クリーム — 行き先の文字 |

### きっぷの色

| トークン | 値 | 用途 |
| --- | --- | --- |
| `--color-ticket` | `#F7F0DC` | きっぷの用紙 |
| `--color-ticket-grain` | `#E3D8BA` | 用紙の地紋（ドットノイズ） |
| `--color-ticket-ink` | `#1F2B35` | きっぷ上の墨 |

### 形状・モーション

| トークン | 値 | 用途 |
| --- | --- | --- |
| `--radius-ticket` | `2px` | きっぷの角。丸めない、面取りのみ |
| `--radius-gate` | `6px` | 改札・ボードの行パネル |
| `--radius-punch` | `9px` | ミシン目の打ち抜き半径 |
| `--duration-osr` | `80ms` | 発車標オシレータの1ステップ（押下・即時） |
| `--duration-osr-15` | `120ms` | オシレータ1.5ステップ（行の hover） |
| `--duration-settle` | `300ms` | 落ち着き（置き換え後の静化） |
| `--duration-flicker` | `420ms` | 発車点滅の1周期 |
| `--ease-flicker` | `steps(1)` | 点滅は角い時間 |
| `--ease-depart` | `cubic-bezier(0.16, 1, 0.3, 1)` | きっぷが改札を通る紙の軽さ |
| `--ease-mechanical` | `cubic-bezier(0.7, 0, 0.2, 1)` | スクロール連動の幾何学的な重さ |
| `--space-track` | `10px` | トラックの行間 |
| `--space-section` | `96px` | セクションの呼吸 |

### レイヤー

| トークン | 値 | 内容 |
| --- | --- | --- |
| `--z-cursor` | `90` | カーソル（最上面） |
| `--z-board` | `80` | ボード |
| `--z-gate` | `70` | 改札の幕 |
| `--z-nav` | `60` | ナビ |

### ダークモード

`prefers-color-scheme: dark` の remap は route-note.css の 1 箇所のみ。紙が board の闇になり、瑠璃→青緑（aqua）、弁柄→深緑（ga）へ差し替わる。夜は「黒に寄せる」のでなく board に溶け込ませる。

## Motion Architecture（責務の分割）

**1要素1エンジン。同一要素を複数のエンジンで同時に制御しない。**

| エンジン | 責務 | 禁止 |
| --- | --- | --- |
| GSAP（[src/lib/gsap.ts](/workspace/src/lib/gsap.ts)） | スクロール演出・文字演出・ピン留め・頁遷移の時間軸。プラグイン登録はアプリ全体でこの1箇所のみ。`gsap.matchMedia()` を使う画面はこのヘルパーの `mm` を使う | CSS の hover 状態の再定義 |
| CSS | hover / transition / 軽量アニメ / 状態（flicker 等） | タイムライン的な多段演出 |
| canvas2d | 発車標ホールの粒子（Particles）。WebGL 不要の軽量実装 | DOM 要素の直接操作 |
| React | 状態・イベント・フォーカス管理 | rAF や transform の手書き |

**React 側の規律**:

- GSAP は `useEffect` + `gsap.context()` で組み、cleanup で必ず `ctx.revert()` する（Board・galleryEntrance の実装パターンに従う）
- リスナー・タイマー・rAF は unmount で必ず止める（Particles・GateTransition と同様）
- SSR で gsap / canvas / window に触れない。すべて `"use client"` + `useEffect` 内

## プリミティブ（departures.css）

| プリミティブ | 説明 |
| --- | --- |
| `.board` | 発車標パネル。硝子越しの質感（`::after` の上からの光と縁の減光） |
| `.board__scan` | 静的スキャンライン。発車標の走査線の記憶 |
| `.board-row` / `__time` / `__dest` / `__status` | 1行 = 時刻（mono・aqua）＋ 行き先（display・cream）＋ 状態（mono・ga） |
| `[data-flicker="true"]` | 発車点滅。1頁1要素まで |
| `.flap` | フラップ文字（点字セル）。複数行では `.flap--plain` |
| `.ds-ticket` | きっぷ。ミシン目の打ち抜き（mask）+ 地紋 + drop-shadow。`__perf`（畳み線）/ `__rule`（宛名下線）/ `__kicker` / `__num` |
| `.ds-ticket--link` | hover で紙が 2px 浮く（`--ease-depart`） |
| `.gate` / `.gate__panel` | 改札の幕。`data-open="true"` で可視化 |
| `.cursor` / `__dot` / `__ring` / `__label` | 探照灯カーソル。`data-label` できっぷの行先欄に変形 |
| `.grain` | 紙の粒子（SVG ノイズの静的オーバーレイ、opacity 0.05） |
| `.hero` / `hero__stage` / `hero__particles` / `hero__inner` / `hero__kicker` / `hero__title` / `hero__char` / `hero__body` / `hero__board` / `hero__ticket*` | 発車標ホール。body は紙のまま、hero だけが闇に沈む |
| `.travel-board` | 旅程表体裁のボード（ブログ等の一覧） |

## コンポーネント（src/components/ui/departures/）

| コンポーネント | 役割 |
| --- | --- |
| `Board` | 発車標。1行1フラップ、文字は手実装スクランブル（Club プラグイン不使用）。`role="list"`・フォーカス可能・`ariaLabel` で行ラベル |
| `Hero` | トップの発車標ホール。時刻→行先→状態の順に浮かび上がる（GSAP）+ 粒子 + きっぷ |
| `Particles` | canvas2d 粒子。ドットが沈み、マウスで避ける。reduced-motion では静止画に縮退 |
| `GateTransition` | 頁遷移の幕。実遷移は Next.js に任せ、幕は視覚のみ。reduced-motion では幕を出さない |
| `Cursor` | 探照灯カーソル。`pointer: fine` のみ。`[data-magnetic]` で寄る、`[data-cursor-label]` で行先表示。リンク/ボタンの focus でもリング表示 |
| `galleryEntrance.ts` | ギャラリーのきっぷエントランス（GSAP）。`data-entrance="ready"` のときだけ発火、完了後に属性を外す |
| `DeparturesProviders` | `Cursor` + `GateTransition` を body 直下に1箇所で読み込む（ja/en layout に置くだけ） |

## ギャラリーの契約（gallery.css）

- **エントランス**: `.cards-container` に `data-entrance="ready"` が付いたときだけ、`.ds-phototicket` を GSAP が stagger で浮かせる。初期状態は CSS 側で `opacity: 0; visibility: hidden`。完了後 `data-entrance` 属性は外れ、`[data-entrance-counter]` の `aria-hidden` が解除される
- **きっぷフォトカード**: `.card` + `.ds-phototicket__stub`（半券）。stub は 4 列以上で表示、`is-1`〜`is-3` では非表示、モバイルでは常に非表示
- **reduced-motion**: `[data-entrance="ready"]` でも即時表示（`opacity: 1; visibility: visible`）に強制

## アクセシビリティの規律

- **prefers-reduced-motion**: departures.css 末尾と gallery.css 内で、点滅・遷移幕・hover 遷移を即時化。JS 側も `matchMedia("(prefers-reduced-motion: reduce)")` で gsap / 粒子を発火させない
- **キーボード**: board 行・きっぷリンクはフォーカス可能。focus-visible は 2px の aqua（ボード上）または瑠璃（紙上）リング。カーソルはリンク/ボタンの focus にも追従する
- **スクリーンリーダー**: 発車標は `role="list"`、行リンクは `ariaLabel` を推奨。エントランスのカウンタは `aria-hidden` から解放されるまで読み上げ対象外
- **touch**: カーソルは `pointer: fine` のみ出現。タッチ環境では hover 効果に依存しない情報提示
- **点滅の制限**: `data-flicker` は 1 頁 1 要素。てんかん配慮（WCAG 2.3.1）

## 採用ルール

1. DEPARTURES の語彙（board / ticket / gate / cursor）を新規ページに使うときは、ページが「旅の到着・出発」を語る画面に限る。フォーム・管理 UI など実務画面ではルートノート（ds-*）を使う
2. トークンを自作しない。足りない値は route-note.css の `DEPARTURES` セクションに追加してから使う
3. 1要素1エンジン。GSAP で動かす要素に CSS transition の状態変化を重ねない
4. 点滅・粒子・幕は「出発の瞬間」にだけ使い、常時演出にしない
5. RockSalt 規律（ルートノート側）は DEPARTURES でも有効。ワードマークとトップタイトルの 2 箇所のみ

### Do / Don't

| Do | Don't |
| --- | --- |
| 時刻は mono・tabular-nums で揃える | 時刻を可変幅フォントで置く |
| きっぷの角は面取り（2px） | きっぷを大きく丸める |
| 発車の瞬間だけ点滅 | 複数行を同時に点滅させる |
| 幕は視覚のみ、実遷移は Next.js | 幕が遷移を待たせる（操作を妨げる） |
| 粒子は canvas2d・密度上限つき | WebGL を装飾として常駐させる |
| reduced-motion で静止表示へ縮退 | reduced-motion でも点滅・粒子を続ける |
| カーソルは pointer: fine のみ | タッチ環境にカスタムカーソルを出す |
