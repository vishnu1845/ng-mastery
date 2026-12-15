import { signal, computed } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OrderTotals } from './order-totals';

describe('signals', () => {
  it('a computed needs no TestBed', () => {
    const bowls = signal(2);
    const total = computed(() => bowls() * 980);

    expect(total()).toBe(1960);
  });

  it('an effect runs on TestBed.tick()', () => {
    const totals = TestBed.runInInjectionContext(() => new OrderTotals());
    TestBed.tick();
    totals.bowls.set(3);
    TestBed.tick();

    expect(totals.log).toEqual(['bowls: 0', 'bowls: 3']);
  });
});
