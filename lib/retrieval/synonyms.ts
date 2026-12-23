/**
 * Phrases that mean the same thing to a Revenue employee but are written differently across documents ("sales leader" in one
 * deck, "revenue leader" in another). When a question uses one phrase of a group, the words of the others are added to the
 * search at a lower weight, so the same answer is found whichever wording the person chose.
 *
 * Only add a group when the phrases are interchangeable for every audience. Terms whose meaning depends on the context
 * (for example "check-in", "core") belong in the glossary, not here. This table is meant to be fed from that glossary.
 */

export const SYNONYM_GROUPS: readonly (readonly string[])[] = [
  // Who leads the commercial team in a market.
  ["sales leader", "revenue leader", "head of sales", "head of revenue", "sales head", "revenue head"],
];

/** Weight of an added synonym word relative to a word the person typed (1). */
export const SYNONYM_WEIGHT = 0.6;

function normalize(text: string): string {
  return ` ${text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim()} `;
}

/** The other phrases of every group that the question uses; empty when it uses none. */
export function synonymPhrases(question: string, groups: readonly (readonly string[])[] = SYNONYM_GROUPS): string[] {
  const q = normalize(question);
  const out: string[] = [];
  for (const group of groups) {
    if (!group.some((p) => q.includes(normalize(p)))) continue;
    for (const p of group) if (!q.includes(normalize(p)) && !out.includes(p)) out.push(p);
  }
  return out;
}
