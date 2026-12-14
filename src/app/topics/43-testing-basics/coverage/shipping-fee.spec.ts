import { shippingFee } from './shipping-fee';

describe('shippingFee', () => {
  it('is free from 3000 yen', () => {
    expect(shippingFee(3500, false)).toBe(0);
  });

  it('adds 800 yen for express', () => {
    expect(shippingFee(1000, true)).toBe(1300);
  });

  it('refuses an empty order', () => {
    expect(() => shippingFee(0, false)).toThrow('Empty order');
  });
});
