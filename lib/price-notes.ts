/**
 * The short English notes that go next to a price while an offer runs (lib/black-friday.ts).
 * Price wording stays in English on every locale, like the rest of the billing text.
 */
import type { Product } from "@/lib/products";
import { formatUsdCents, promoUntilLabel } from "@/lib/black-friday";
import { currentPackOffer, formatPackListPrice, packPercentOff, type CreditPack } from "@/lib/credit-packs";


/**
 * " (Black Friday price until Dec 24, 11:59 pm PT; regular $69.90)" for a discount from a price the
 * product has sold at, " (launch price until Jan 24, 11:59 pm PT; then $119.90)" for a new
 * product's opening price (promoThenText when the launch has more steps), "" when there is no offer.
 */
export function productPriceNote(p: Product): string {
  if (!p.originalPriceInCents || p.originalPriceInCents <= p.priceInCents) return "";
  const until = promoUntilLabel(p.promoValidUntil);
  const other = formatUsdCents(p.originalPriceInCents);
  return p.promoKind === "launch"
    ? ` (launch price until ${until}; then ${p.promoThenText ?? other})`
    : ` (Black Friday price until ${until}; regular ${other})`;
}

/** " (New Year pack: 10% off $50 until Jan 15, 11:59 pm PT)", or "" when the pack is not on sale. */
export function packPriceNote(pack: CreditPack, now: number = Date.now()): string {
  const off = packPercentOff(pack, now);
  const offer = currentPackOffer(now);
  return off > 0 && offer ? ` (${offer.name}: ${off}% off ${formatPackListPrice(pack)} until ${offer.endsLabel})` : "";
}
