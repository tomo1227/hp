import assert from "node:assert/strict";
import test from "node:test";
import { POST } from "../app/api/ogp/route.ts";

function requestOgp(url) {
  return POST(
    new Request("https://example.com/api/ogp", {
      method: "POST",
      body: JSON.stringify({ url }),
    }),
  );
}

test("rejects unregistered URLs without sending a request", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", () => {
    assert.fail("Unexpected outbound request");
  });

  for (const url of [
    "not a URL",
    "https://example.org/",
    "https://pathy.jp/unregistered",
    "https://pathy.jp/?extra=1",
  ]) {
    const response = await requestOgp(url);
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
      error: "Invalid or disallowed URL",
    });
  }
  assert.equal(fetchMock.mock.callCount(), 0);
});

test("fetches the registered URL and returns the card's metadata", async (t) => {
  const fetchMock = t.mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(
        `<meta property="og:title" content="タイトル">
         <meta property="og:description" content="Description">
         <meta property="og:image" content="https://pathy.jp/card.png">
         <meta property="og:image:alt" content="Cover">`,
        { headers: { "Content-Type": "text/html; charset=utf-8" } },
      ),
  );

  const response = await requestOgp("https://pathy.jp");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    title: "タイトル",
    description: "Description",
    image: "https://pathy.jp/card.png",
    imageAlt: "Cover",
    url: "https://pathy.jp/",
    favicon: "https://www.google.com/s2/favicons?domain=pathy.jp&sz=20",
  });
  assert.equal(fetchMock.mock.callCount(), 1);
  assert.equal(fetchMock.mock.calls[0].arguments[0], "https://pathy.jp/");
});

test("rejects a redirect without requesting its destination", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", async () =>
    Response.redirect("https://example.org/"),
  );
  t.mock.method(console, "error", () => {});

  const response = await requestOgp("https://pathy.jp/");
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), {
    error: "Failed to fetch OGP data",
  });
  assert.equal(fetchMock.mock.callCount(), 1);
  assert.equal(fetchMock.mock.calls[0].arguments[1].redirect, "manual");
});
