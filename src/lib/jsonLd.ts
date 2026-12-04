/**
 * JSON-LD を <script type="application/ld+json"> に安全に埋め込むための文字列を返す。
 * "</script>" 等の break-out を防ぐため、"<" をエスケープする。
 */
export function jsonLdStringify(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
