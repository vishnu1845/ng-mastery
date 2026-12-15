import { TestBed } from '@angular/core/testing';
import { Analytics, Checkout, PaymentApi } from './checkout';

describe('Checkout', () => {
  const payments = { charge: vi.fn() };

  beforeEach(() => {
    payments.charge.mockReset();
    TestBed.configureTestingModule({ providers: [{ provide: PaymentApi, useValue: payments }] });
  });

  it('pays with a fake payment API', async () => {
    payments.charge.mockResolvedValue('paid');

    expect(await TestBed.inject(Checkout).pay(1960)).toBe('paid');
    expect(payments.charge).toHaveBeenCalledWith(1960);
  });

  it('reports a failed payment', async () => {
    payments.charge.mockRejectedValue(new Error('Card declined'));
    const track = vi.spyOn(TestBed.inject(Analytics), 'track');

    expect(await TestBed.inject(Checkout).pay(1960)).toBe('failed: Card declined');
    expect(track).toHaveBeenCalledWith('checkout:error');
  });
});
