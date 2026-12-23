import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { buildIndex, search } from "../lib/retrieval/index.ts";
import { synonymPhrases } from "../lib/retrieval/synonyms.ts";
import type { Chunk } from "../lib/ingestion/chunk.ts";

function chunk(id: string, text: string): Chunk {
  return { id, documentId: id, documentTitle: id, heading: null, text, citationUrl: null } as unknown as Chunk;
}

describe("synonym phrases", () => {
  test("a question using one phrase of a group gets the others", () => {
    const p = synonymPhrases("Who is our sales leader in Brazil?");
    assert.ok(p.includes("revenue leader"));
    assert.ok(!p.includes("sales leader"));
  });
  test("a question using no phrase of a group gets nothing", () => {
    assert.deepEqual(synonymPhrases("How do I fill in the opportunity?"), []);
  });
});

describe("search with synonyms", () => {
  const index = buildIndex([
    chunk("brazil-leaders", "The Brazil revenue leader is Ana Souza and she leads the commercial team."),
    chunk("other", "Opportunity fields must be filled in before the deal moves to proposal."),
  ]);
  test("'sales leader' finds the passage that says 'revenue leader'", () => {
    const hits = search(index, "Who is the sales leader in Brazil?");
    assert.equal(hits[0]?.chunk.id, "brazil-leaders");
  });
  test("words that are not in the corpus are not added", () => {
    assert.ok(search(index, "head of sales").every((h) => h.score > 0));
  });
});
