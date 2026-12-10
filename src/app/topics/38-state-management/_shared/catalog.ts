// THE SAME SMALL SHOP in every lesson, so each way of keeping state builds the same cart

export interface Product {
  id: number;
  name: string;
  /** In cents. */
  price: number;
}

export interface CartLine extends Product {
  quantity: number;
}

export const CATALOG: Product[] = [
  { id: 1, name: 'Keyboard', price: 4900 },
  { id: 2, name: 'Mouse', price: 2500 },
  { id: 3, name: 'Monitor', price: 18900 },
];

export const [KEYBOARD, MOUSE, MONITOR] = CATALOG;

/** 4900 → "$49.00" */
export function money(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

/** One more of a product: a new array, with the product's line replaced or added. Never mutates. */
export function addTo(lines: readonly CartLine[], product: Product): CartLine[] {
  return lines.some((line) => line.id === product.id)
    ? lines.map((line) =>
        line.id === product.id ? { ...line, quantity: line.quantity + 1 } : line,
      )
    : [...lines, { ...product, quantity: 1 }];
}

export function countOf(lines: readonly CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function totalOf(lines: readonly CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
}
