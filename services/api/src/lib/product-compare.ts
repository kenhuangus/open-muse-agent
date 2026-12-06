export type MerchantOffer = {
  merchant: string;
  product: string;
  priceCents: number;
  url: string;
};

export const PRODUCT_COMPARE_FIXTURES: MerchantOffer[] = [
  {
    merchant: "AlphaMart",
    product: "Noise-cancelling headphones",
    priceCents: 19900,
    url: "https://example.com/alpha/headphones",
  },
  {
    merchant: "BetaBuy",
    product: "Noise-cancelling headphones",
    priceCents: 18450,
    url: "https://example.com/beta/headphones",
  },
  {
    merchant: "GammaGoods",
    product: "Noise-cancelling headphones",
    priceCents: 21000,
    url: "https://example.com/gamma/headphones",
  },
];

export function compareProducts(offers = PRODUCT_COMPARE_FIXTURES) {
  const sorted = [...offers].sort((a, b) => a.priceCents - b.priceCents);
  const best = sorted[0];
  return {
    product: best.product,
    offers: sorted,
    bestMerchant: best.merchant,
    bestPriceCents: best.priceCents,
    savingsVsHighestCents: sorted[sorted.length - 1].priceCents - best.priceCents,
  };
}
