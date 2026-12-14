import { TestBed } from '@angular/core/testing';
import { OrderStatus } from './order-status';

describe('OrderStatus (zoneless)', () => {
  it('shows a signal change after whenStable()', async () => {
    const fixture = TestBed.createComponent(OrderStatus);
    fixture.componentInstance.status.set('paid');
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.status').textContent).toBe('Status: paid');
  });

  it('waits for pending tasks: whenStable() resolves after the save', async () => {
    const fixture = TestBed.createComponent(OrderStatus);
    fixture.componentInstance.save();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.status').textContent).toBe('Status: saved');
  });
});
