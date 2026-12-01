/** A helper both shared pages import. The build puts it in a chunk of its own. */
export const PRICE_TABLE = Array.from({ length: 200 }, (_, i) => ({
  sku: `SKU-${String(i + 1).padStart(4, '0')}`,
  price: 499 + ((i * 37) % 900),
}));

export function cheapest(): string {
  const best = PRICE_TABLE.reduce((low, row) => (row.price < low.price ? row : low));
  return `${best.sku} at ₹${best.price}`;
}
