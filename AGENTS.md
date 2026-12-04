# リポジトリのルール

コミットメッセージを作成・レビューするときは、[英語版の `conventional-commit`](.agents/skills/conventional-commit/SKILL.md) をベースにし、矛盾する場合だけ [このリポジトリの独自ルール](.agents/skills/conventional-commit-ja/SKILL.md) を優先する。スキルを直接呼び出せない場合はリンク先を読む。

コミットメッセージは `type(scope): 日本語の要約` の1行だけとし、本文やフッターは付けない。空でない `scope` を必須とし、破壊的変更の場合は `type(scope)!: 日本語の要約` とする。

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
