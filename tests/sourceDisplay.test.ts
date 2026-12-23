import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { groupSources, humanizeTitle } from "../lib/ui/sourceDisplay.ts";

describe("humanizeTitle", () => {
  test("drops file-name leftovers", () => {
    assert.equal(humanizeTitle("PMM _ Slide Library _ US _ DO NOT EDIT"), "PMM Slide Library US");
    assert.equal(humanizeTitle("[RKC-000020] Sales Tools Access Guide"), "Sales Tools Access Guide");
    assert.equal(humanizeTitle("Recorded Session | [Salesloft] Best Practices for Reps"), "Recorded Session · Salesloft Best Practices for Reps");
  });
  test("keeps an ordinary title and never returns an empty one", () => {
    assert.equal(humanizeTitle("Client Segmentation - Contract Adherence T3/T4"), "Client Segmentation - Contract Adherence T3/T4");
    assert.equal(humanizeTitle("DO NOT EDIT"), "DO NOT EDIT");
  });
});

describe("groupSources", () => {
  const s = (documentTitle: string, heading: string | null, citationUrl: string | null, restriction?: string) => ({ documentTitle, heading, citationUrl, restriction });
  test("one row per document with its distinct sections, in rank order", () => {
    const rows = groupSources([s("Doc A", "Intro", "https://a"), s("Doc B", null, "https://b"), s("Doc A", "Intro", "https://a"), s("Doc A", "Steps", "https://a")]);
    assert.deepEqual(rows.map((r) => r.title), ["Doc A", "Doc B"]);
    assert.deepEqual(rows[0].sections, ["Intro", "Steps"]);
  });
  test("keeps at most three sections, a link when any passage has one, and the restriction", () => {
    const rows = groupSources([s("Doc A", "1", null), s("Doc A", "2", "https://a", "Internal use only"), s("Doc A", "3", null), s("Doc A", "4", null)]);
    assert.equal(rows[0].sections.length, 3);
    assert.equal(rows[0].url, "https://a");
    assert.equal(rows[0].restriction, "Internal use only");
  });
  test("a heading that repeats the title is not shown as a section", () => {
    assert.deepEqual(groupSources([s("Doc A", "Doc A", null)])[0].sections, []);
  });
  test("no sources gives no rows", () => {
    assert.deepEqual(groupSources([]), []);
  });
});

describe("outdated sources", () => {
  test("the standard outdated caveat becomes a flag on the source, not a per-source note", async () => {
    const { OUTDATED_CAVEAT } = await import("../lib/governance/registry.ts");
    const rows = groupSources([
      { documentTitle: "A", heading: null, citationUrl: null, restriction: OUTDATED_CAVEAT },
      { documentTitle: "B", heading: null, citationUrl: null, restriction: "Only released for the US" },
      { documentTitle: "C", heading: null, citationUrl: null },
    ]);
    assert.equal(rows[0].outdated, true);
    assert.equal(rows[0].restriction, undefined);
    assert.equal(rows[1].restriction, "Only released for the US");
    assert.equal(rows[1].outdated, undefined);
    assert.equal(rows[2].outdated, undefined);
  });
});

describe("source dates and the outdated notice", () => {
  test("keeps the most recent update date of a document's passages", () => {
    const rows = groupSources([
      { documentTitle: "A", heading: null, citationUrl: null, updated: "2026-05-01" },
      { documentTitle: "A", heading: null, citationUrl: null, updated: "2026-10-01" },
      { documentTitle: "B", heading: null, citationUrl: null },
    ]);
    assert.equal(rows[0].updated, "2026-10-01");
    assert.equal(rows[1].updated, undefined);
  });
  test("names the flagged sources, or counts them when there are many, and says nothing when none is flagged", async () => {
    const { outdatedNotice } = await import("../lib/ui/sourceDisplay.ts");
    const row = (title: string, outdated?: boolean) => ({ title, url: null, sections: [], outdated });
    assert.equal(outdatedNotice([row("A"), row("B")]), null);
    assert.equal(outdatedNotice([row("A", true), row("B"), row("C", true)]), "Possibly outdated: A, C. Confirm before sharing with a client.");
    assert.equal(outdatedNotice([row("A", true), row("B", true), row("C", true), row("D", true), row("E")]), "Possibly outdated: 4 of the 5 sources. Confirm before sharing with a client.");
  });
});
