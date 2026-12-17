import test from "node:test";
import assert from "node:assert/strict";
import { isRegionInvariantQuestion } from "../lib/applicability/regionInvariant.ts";
import { applyApplicability } from "../lib/applicability/evaluate.ts";
import type { Chunk } from "../lib/ingestion/chunk.ts";
import type { ScoredChunk } from "../lib/retrieval/index.ts";

const regional = (id: string, regions: string[]): ScoredChunk => ({
  score: 10,
  chunk: { id, documentId: id, documentTitle: id, heading: null, text: "Wellhub+ slide", citationUrl: null, citationUrlType: null, regions, regionScope: "regional", governance: { status: "unregistered" } } as unknown as Chunk,
});

test("Wellhub+ product and pricing-method questions do not depend on the region", () => {
  assert.equal(isRegionInvariantQuestion("How should I present Wellhub+ for my prospect?"), true);
  assert.equal(isRegionInvariantQuestion("What is WH+ and who is it for?"), true);
  assert.equal(isRegionInvariantQuestion("Quais são os modelos de preço do Wellhub+? Pagar por assinante ou pela base toda?"), true);
  assert.equal(isRegionInvariantQuestion("What are the Wellhub+ pricing methods: pay per subscriber or pay for all base?"), true);
});

test("Wellhub+ price details do depend on the region", () => {
  assert.equal(isRegionInvariantQuestion("How much does Wellhub+ cost?"), false);
  assert.equal(isRegionInvariantQuestion("Qual o preço do Wellhub+ por colaborador?"), false);
  assert.equal(isRegionInvariantQuestion("What discount can I give on Wellhub+?"), false);
});

test("filling in Salesforce does not depend on the region; other questions are not affected", () => {
  assert.equal(isRegionInvariantQuestion("How to fill in WH+ information on SF"), true);
  assert.equal(isRegionInvariantQuestion("Como preencher os campos da oportunidade no Salesforce?"), true);
  assert.equal(isRegionInvariantQuestion("What are the Rules of Engagement?"), false);
  assert.equal(isRegionInvariantQuestion("How much is the Per Subscriber price in Mexico?"), false);
});

test("a region-invariant question is answered from region-specific sources without asking for the region", () => {
  const ranked = [regional("us", ["United States"]), regional("br", ["Brazil"])];
  assert.equal(applyApplicability([], ranked, 5, { strongRegionalRatio: 0.7 }).mode, "must-clarify");
  const open = applyApplicability([], ranked, 5, { strongRegionalRatio: 0.7, regionInvariant: true });
  assert.equal(open.mode, "none");
  assert.equal(open.eligible.length, 2);
  assert.equal(open.withheldCount, 0);
});

test("a region the user stated still decides, even for a region-invariant question", () => {
  const ranked = [regional("us", ["United States"]), regional("br", ["Brazil"])];
  const d = applyApplicability(["Brazil"], ranked, 5, { regionInvariant: true });
  assert.deepEqual(d.eligible.map((r) => r.chunk.id), ["br"]);
  assert.equal(d.mismatchCount, 1);
});
