/**
 * Questions whose answer does not change with the user's region (Product decision, 2026-12-17).
 *
 * - Wellhub+ is one product everywhere. What varies by region is the price details, which Hubi does not hold. So a question about the
 *   Wellhub+ product, or about its pricing methods (pay per subscriber per month, pay for the whole base), never needs a region;
 *   a question about prices, discounts or "how much" still does.
 * - Filling in information in Salesforce usually does not vary by region. Where the playbook says it does, the sources carry their own
 *   region label and the answer says so.
 *
 * For these questions the Applicability Layer does not withhold a region-specific source, or ask for the region, only because the region is
 * unknown. A region the user states still wins, and a question that says the answer depends on the user's own region ("in my region") still asks.
 */

const WELLHUB_PLUS = /\b(?:wellhub|wh)\s*\+|\bwellhub\s+plus\b/i;

const PRICE_DETAIL_CUE =
  /\b(price|prices|pricing|how much|cost|costs|discount|discounts|rate card|pepm|pre[cç]os?|precifica[cç][aã]o|valor|valores|quanto|precios?|cu[aá]nto|descuentos?|tarifas?)\b/i;

const PRICING_METHOD_CUE =
  /\b(models?|methods?|modelos?|m[eé]todos?|per subscriber|pay per|pay for (?:the )?(?:all|whole|entire)|flat fee|por assinante|por suscriptor|pagar por)\b/i;

const SALESFORCE = /\b(?:sf|salesforce)\b/i;
const FILL_IN_CUE = /\b(fill|filling|filled|complete|completing|preencher|preencho|preenchimento|rellenar|completar|fields?|campos?|register|registering|cadastrar|cadastro)\b/i;

export function isRegionInvariantQuestion(question: string): boolean {
  const q = String(question ?? "");
  if (WELLHUB_PLUS.test(q)) return !PRICE_DETAIL_CUE.test(q) || PRICING_METHOD_CUE.test(q);
  return SALESFORCE.test(q) && FILL_IN_CUE.test(q);
}
