# ルートノート・デザインシステム

tomokiota.com のデザインシステム「ルートノート」の定義と利用方法です。

- トークン定義: [src/app/styles/route-note.css](/workspace/src/app/styles/route-note.css)
- プリミティブ（共通スタイル）: [src/app/styles/primitives.css](/workspace/src/app/styles/primitives.css)
- React コンポーネント: [src/components/ui/ds/](/workspace/src/components/ui/ds)

> **実験層: DEPARTURES** — 「/」とギャラリーを発車標ときっぷで演出する表現層は、別ドキュメント [DEPARTURES・デザインシステム](departures-design-system.md) に定義しています。トークンは同じ [route-note.css](/workspace/src/app/styles/route-note.css) に一元管理され、DEPARTURES はルートノートの上に載る層です。

## デザイン方針

旅行記録・写真の整理という「旅の記帳」という体験を軸に、紙のノートを想起させる静かな画面に、移動を表す瑠璃色の線を唯一の表現として置く方針です。

- **一次元の表現** — 水平方向（時間）と垂直方向（場所）という「線」でしか語らない。カードグリッド・シャドウ・グラデーションといったモダン Web の慣習は採用しない。
- **制限された装飾** — RockSalt はワードマークとトップタイトルのみ。角丸は 6px の一つ。装飾シャドウは不使用で、装飾は罫（1px 藍墨）と余白で構成する。
- **共通のリズム** — 8px 基準の余白尺度・標準タイポスケール・単一アクセント（瑠璃）で全ページのリズムを統一する。
- **状態も同じ線で語る** — hover は色（藍墨→瑠璃）だけで伝え、影やスケールを使わない。focus は 2px 瑠璃リング。モーションは「移動の完了」を示すときだけ使う。

## トークン

トークンは [route-note.css](/workspace/src/app/styles/route-note.css) の `@theme` で定義しています。Tailwind クラス（例: `bg-paper`, `text-ink`, `border-ink/20`）と CSS 変数（例: `var(--color-lapis)`）の両方から使えます。

### カラーパレット

| トークン | 値 | 用途 |
| --- | --- | --- |
| `--color-paper` | `#F6F4EE` | 明背景（紙） |
| `--color-ink` | `#26333E` | 本文・罫（藍墨） |
| `--color-lapis` | `#2E5FA3` | 主アクセント。ルート・リンク・アクティブ（瑠璃） |
| `--color-beryl` | `#A63B2A` | 副アクセント。現在地・お気に入り（弁柄） |
| `--color-shallow` | `#C9D8E3` | 水面・hover（薄海） |
| `--color-night` | `#101820` | ダーク背景（夜図） |

派生トークン: `--color-ink-soft`（弱め文字）・`--color-ink-faint`（罫・プレースホルダ）・`--color-surface`（カード面）・`--color-night-soft` / `--color-night-faint` / `--color-night-paper`（夜図の派生）・`--color-shallow-soft`（夜図の hover）。

`prefers-color-scheme: dark` では `--color-paper` が `#101820` に、`--color-ink` 系が夜図の派生色に自動で切り替わります（既存サイトの OS 追従方式を踏襲）。

**ルール**

- コンポーネントに生の HEX を書かない。必ずトークン経由で参照する。
- 瑠璃を既定のアクセントに、弁柄は「現在地・お気に入り」など意味が定まった箇所だけに使う。
- テキストと背景のコントラストは 4.5:1 を満たす（両モードで検証済みの組み合わせは上表の通り）。

### タイポグラフィ

| トークン | 定義 | 用途 |
| --- | --- | --- |
| `--font-sans` | `var(--font-geist-sans)`, Zen Kaku Gothic New, … | UI・本文の既定 |
| `--font-mono` | `var(--font-geist-mono)`, … | 日付・数値・座標 |
| `--font-display` | `var(--font-zen-antique)`, … | 見出し（RockSalt は使わない） |
| `--font-rootsalt` | RockSalt, cursive | **ワードマーク・トップタイトル専用** |

**RockSalt 規律（最重要）**: RockSalt を新規の場所に使わない。許されるのは `Header` のワードマークとトップページのタイトルの 2 箇所だけ。見出し的一般は `--font-display`（Zen Antique Soft）または `--font-sans` を使う。

日本語フォントは `next/font/google` の Zen Kaku Gothic New（400・500・700・自己ホスト化）を [ja/layout.tsx](/workspace/src/app/ja/layout.tsx)・[en/layout.tsx](/workspace/src/app/en/layout.tsx) で読み込み、`--font-zen-gothic` 変数として提供しています。

**タイポスケール**: `--text-*` は Tailwind 標準スケールを踏襲（xs 12px 〜 4xl 36px）。行間は本文 1.6、見出し 1.3、UI 1.5。UI・日本語本文は `letter-spacing: 0.01em`。

### 余白

`--spacing` は 8px 基準。Tailwind の `p-4`（= 16px）・`gap-6`（= 24px）などがそのままトークンになります。セクション間は 40〜48px、要素間は 8・12・16px を基本とする。

### 角丸・罫・シャドウ

| トークン | 値 | 用途 |
| --- | --- | --- |
| `--radius-ds` | `6px` | 全コンポーネント共通の角丸。他の値は使わない |
| `--border-width-ds` | `1px` | 罫はすべて 1px |

影トークンは存在しません。影の代わりに 1px 罫と面の色差（`--color-paper` と `--color-surface`）で階層を作ります。

### モーション

| トークン | 値 | 用途 |
| --- | --- | --- |
| `--duration-ds-instant` | `80ms` | 押下フィードバック |
| `--duration-ds-fast` | `160ms` | hover / focus / 色 |
| `--duration-ds-base` | `240ms` | 開閉・置き換え |
| `--duration-ds-draw` | `800ms` | 旅路線の描画（1 回のみ） |
| `--ease-ds-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | 入りの減速 |
| `--ease-ds-inout` | `cubic-bezier(0.65, 0, 0.35, 1)` | 往復 |

**ルール**: 幅・高さ・top/left はアニメートしない（transform / opacity / 色・罫のみ）。reduced-motion ではすべてのトランジションを 0.01ms まで短縮（primitives.css の共通ブロック）。`--duration-ds-draw` の旅路線は `stroke-dashoffset` による 1 回限りの描画で、reduced-motion 時は描画済みの状態で表示する。

### ブレークポイント

Tailwind 4 の標準（`sm` 640 / `md` 768 / `lg` 1024 / `xl` 1280px）をそのまま使う。上書きはしない。カラム設計の目安: <640px 1 カラム / 640–1023px 1〜2 カラム / 1024px+ 2〜3 カラム。

## コンポーネント

共通スタイルは [primitives.css](/workspace/src/app/styles/primitives.css) の `.ds-*` クラス、React ラッパーは [src/components/ui/ds/](/workspace/src/components/ui/ds) にあります。スタイルだけ使う場合もクラス名の対応は同じです。

### Button（`ds-btn`）

```tsx
import { Button } from "@/components/ui/ds/Button";

<Button variant="primary">保存する</Button>
<Button variant="secondary" size="sm">キャンセル</Button>
<Button variant="ghost" aria-label="閉じる">×</Button>
<Button loading>送信中…</Button>
```

- `variant`: `"primary"`（瑠璃地・白文字、主要アクション 1 画面 1 つ） / `"secondary"`（紙地 + 1px 罫） / `"ghost"`（透過・hover で薄海）
- `size`: `"sm"`（32px） / `"md"`（40px） / `"lg"`（48px、モバイル主要操作）
- `loading` 中は aria-busy と `ds-btn-spinner` を表示し、二重送信防止は呼び出し側で行う
- `as="a"` でリンク風の見た目のアンカーにできる。アイコンのみのボタンは必ず `aria-label` を付ける
- クラスだけ使う場合: `ds-btn ds-btn--primary ds-btn--md`

### フォーム（Input / Textarea / Select）

```tsx
<Input label="タイトル" error="タイトルを入力してください" required />
<Textarea label="本文" rows={6} />
<Select label="旅" options={[...]} />
```

- `label` を渡すと自動で `htmlFor` / `id` が接続される。プレースホルダを label の代わりにしない
- `error` があると `aria-invalid` + `aria-describedby`（エラーメッセージ）が接続され、罫が弁柄になる。エラーはフィールドの直下に表示する（ページ上部に集約しない）
- サイズは 40px（`ds-field__control`）。クラスだけ使う場合: `ds-field` > `label.ds-field__label` + `input.ds-field__control` + `p.ds-field__error`

### Card（`ds-card`）

```tsx
<Card interactive>
  <h3 className="font-display">旅程 3 日目</h3>
  <p>…</p>
</Card>
```

- 構成は `padding: 24px`・`radius: 6px`・`1px 罫`・背景 `--color-surface`。影は付けない
- `interactive` で hover 時に罫と文字が瑠璃に変わる（影・スケールは使わない）。全体をリンクにするときは `as="a"`
- クラスだけ使う場合: `ds-card`（+ `ds-card--interactive`）

### Chip（`ds-chip`）

```tsx
<Chip selected>はじまりの街</Chip>
```

- タグ・フィルタの選択 UI。selected は瑠璃地・白文字で表現
- クリックできるフィルタは `interactive` を付ける（内部は native button + `aria-pressed`）
- クラスだけ使う場合: `ds-chip`（+ `ds-chip--selected` / `ds-chip--interactive`）

### Spinner

```tsx
<Spinner size="md" label="読み込み中" />
```

- `label` は必須（`role="status"` + `sr-only` ラベル）。単体の `ds-spinner` クラスもある
- ページ遷移などの大型ローディングには `size="lg"`、ボタン内には `Button loading` を使う

### アイコン（ds/icon.tsx）

- インライン SVG（stroke: currentColor / 24×24 / stroke-width 1.5 / round join・cap）のみ。emoji や Web フォントアイコンは使わない
- 装飾アイコンは `aria-hidden`（デフォルト）、意味を持つアイコンには `label` を渡す
- 同梱: `MapPinIcon` / `HeartIcon` / `ChevronRightIcon` / `CloseIcon` / `CompassIcon` / `CalendarIcon`。追加する場合は同じ規律で `ds/icon.tsx` に足す
- サイズは `width/height` props またはフォントサイズ継承。大きさの基本は 16px（inline）/ 20px（button）

### 行リスト・ナビゲーション

- 行リスト: `ds-rowlist` > `a.ds-row`（区切り 1px 罫、hover は瑠璃文字 + `>` の表示）。カードでなく行で語るのが本システムの基本形
- ナビ: `ds-nav` > `a.ds-nav__link`（現在位置は `aria-current="page"` + 瑠璃 + 瑠璃の下罫 2px）。モバイルでは折り返しスクロール可

## 採用ルール

1. **新規 UI は必ずこのシステムを使う。** 既存ページ（blogs.css・sidebar.css 等）は現行の見た目を維持する。刷新は別途このシステムへ段階的に寄せる。旅の到着・出発を語る演出ページ（トップ・ギャラリー）のみ、[DEPARTURES](departures-design-system.md) の語彙を使う。
2. `.ds-*` 名前空間の外で新しい共通スタイルを作らない。既存 CSS への追記も既存ページの見た目を変えない範囲で行う。
3. 色・角丸・影・モーションを自作しない。必要なトークンが無い場合は route-note.css に追加してから使う。
4. `@config` の theme 拡張（tailwind.config.ts）にはトークンを足さない。トークンは route-note.css に一元管理する。
5. フォーカスリングは消さない。`outline: none` の単独指定は禁止（focus-visible の 2px 瑠璃リングを使う）。

### Do / Don't

| Do | Don't |
| --- | --- |
| 瑠璃は「移動・選択・リンク」に使う | 瑠璃を装飾的な大面积に使う |
| 1px 藍墨罫で構造を示す | 影やグラデーションで階層を作る |
| hover は色だけ変える | hover でスケールや影を変える |
| RockSalt は決まった 2 箇所だけ | RockSalt を見出しに使う |
| フォームエラーはフィールド直下 | エラーをページ上部にまとめるだけ |
| `aria-pressed` / `aria-current` で状態を持つ | 色だけで選択状態を表す |
| 8px 系の余白 | 端数の余白（10px・18px など） |

## トラブルシュート

- **`bg-paper` などのクラスが効かない** → route-note.css が globals.css から import されているか、また `@import` が `tailwindcss` の後（かつ `@config` より前）に置かれているか確認する。
- **ダークモードで色が変わらない** → 上書きせずトークン（`--color-paper` など）を使っているか確認する。`prefers-color-scheme` の切替は route-note.css の 1 箇所でのみ行う。
- **RockSalt を使いたい** → 使えません。ワードマークとトップタイトル以外での使用は禁止です。見出しは `--font-display` を検討してください。
