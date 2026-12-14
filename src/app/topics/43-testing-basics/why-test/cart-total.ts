// SECTION THE CODE UNDER TEST
// A cart total with a coupon. `cartTotal` is right; `cartTotalRefactored` is what a "small
// cleanup" turned it into: it looks the same and is wrong for more than one bowl.

export interface CartItem {
  name: string;
  price: number;
  quantity: number;
}

/** Sum of price × quantity, minus a percent coupon, rounded to whole yen. */
export function cartTotal(items: CartItem[], couponPercent = 0): number {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return Math.round(subtotal * (1 - couponPercent / 100));
}

/** The same function after a refactor: the quantity got lost. */
export function cartTotalRefactored(items: CartItem[], couponPercent = 0): number {
  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  return Math.round(subtotal * (1 - couponPercent / 100));
}
