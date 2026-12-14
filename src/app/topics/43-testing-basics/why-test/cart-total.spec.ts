import { cartTotal } from './cart-total';

// The tests the lesson runs in your browser. `npm test` runs them with Vitest.

describe('cartTotal', () => {
  it('is 0 for an empty cart', () => {
    expect(cartTotal([])).toBe(0);
  });

  it('adds price × quantity', () => {
    expect(cartTotal([{ name: 'Ramen', price: 980, quantity: 3 }])).toBe(2940);
  });

  it('takes a percent coupon off', () => {
    expect(cartTotal([{ name: 'Gyoza', price: 450, quantity: 2 }], 10)).toBe(810);
  });

  it('rounds to whole yen', () => {
    expect(cartTotal([{ name: 'Tea', price: 333, quantity: 1 }], 15)).toBe(283);
  });
});
