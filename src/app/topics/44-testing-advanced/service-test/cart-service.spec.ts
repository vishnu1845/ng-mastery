import { TestBed } from '@angular/core/testing';
import { CartService, PriceList } from './cart-service';

describe('CartService', () => {
  it('adds prices from the real PriceList', () => {
    const cart = TestBed.inject(CartService);
    cart.add('Ramen');
    cart.add('Gyoza');

    expect(cart.total()).toBe(1430);
  });

  it('uses a fake PriceList', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PriceList, useValue: { priceOf: () => 100 } }],
    });
    const cart = TestBed.inject(CartService);
    cart.add('Ramen');

    expect(cart.total()).toBe(100);
  });
});
