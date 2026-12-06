import assert from "node:assert/strict";
import test from "node:test";
import { POST } from "../app/api/contact/route.ts";

test.beforeEach((t) => {
  const key = "NEXT_PUBLIC_TURNSTILE_SECRET_KEY";
  const previous = process.env[key];
  process.env[key] = "test-key";
  t.after(() => {
    if (previous === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = previous;
    }
  });
});

function submitContact(email) {
  return POST(
    new Request("https://example.com/api/contact", {
      method: "POST",
      body: JSON.stringify({
        title: "Test inquiry",
        name: "Test",
        email,
        category: "Other",
        source: "Website",
        message: "This is a test inquiry.",
        turnstileToken: "test-token",
      }),
    }),
  );
}

test("accepts trimmed emails with multiple domain labels", async (t) => {
  const verify = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ success: false }),
  );

  const response = await submitContact("  name+tag@sub.example.com  ");
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { message: "Spam check failed." });
  assert.equal(verify.mock.callCount(), 1);
});

test("rejects invalid email input before contacting Turnstile", async (t) => {
  const verify = t.mock.method(globalThis, "fetch", () => {
    assert.fail("Unexpected Turnstile request");
  });

  for (const email of [
    42,
    "@example.com",
    "name@@example.com",
    "name@exam ple.com",
    "name@example",
    "name@.com",
    "name@example.",
  ]) {
    const response = await submitContact(email);
    assert.equal(response.status, 400, String(email));
    assert.deepEqual(await response.json(), { message: "Invalid request." });
  }
  assert.equal(verify.mock.callCount(), 0);
});
