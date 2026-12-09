import test from "node:test";
import assert from "node:assert/strict";
import { tokenize, WELLHUB_PLUS_TERM } from "../lib/retrieval/index.ts";

test("Wellhub+, WH+ and Wellhub Plus are one term that is not the company name", () => {
  for (const text of ["How do I present Wellhub+ to a prospect?", "fill in WH+ on SF", "wellhub + for clients", "Wellhub Plus pricing", "WELLHUB+"]) {
    assert.ok(tokenize(text).includes(WELLHUB_PLUS_TERM), text);
  }
  assert.ok(!tokenize("Wellhub+ for prospects").includes("wellhub"));
});

test("the company name and ordinary words are left alone", () => {
  assert.deepEqual(tokenize("Wellhub pricing for clients"), ["wellhub", "pricing", "clients"]);
  assert.ok(!tokenize("What does WH stand for?").includes(WELLHUB_PLUS_TERM));
  assert.ok(!tokenize("a plus point for Wellhub").includes(WELLHUB_PLUS_TERM));
});
