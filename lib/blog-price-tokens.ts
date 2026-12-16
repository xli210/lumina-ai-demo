import { facestudioProPriceText } from "@/lib/facestudio-pro-price";
import { facestudioVProPriceText, VPRO_ADDS } from "@/lib/facestudio-v-pro-price";

/**
 * Blog posts write app prices as {{fsPro}} and {{vPro}} (and the V Pro list as {{vProAdds}}); every place that
 * shows a post's text (the blog page, llms-full.txt) fills them from the product getters when it renders, so a sale
 * price never outlives the sale. Anything without "{{" is returned unchanged.
 */
export function fillBlogPrices(s: string): string {
  if (!s.includes("{{")) return s;
  return s
    .replaceAll("{{fsPro}}", facestudioProPriceText({ suffix: "one-time", short: true }))
    .replaceAll("{{vPro}}", facestudioVProPriceText({ suffix: "one-time", short: true }))
    .replaceAll("{{vProAdds}}", VPRO_ADDS.map((x) => `- ${x}`).join("\n"));
}
