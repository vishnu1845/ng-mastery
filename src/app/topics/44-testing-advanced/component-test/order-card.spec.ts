import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Order, OrderCard } from './order-card';

describe('OrderCard', () => {
  it('renders the inputs', async () => {
    const fixture = TestBed.createComponent(OrderCard);
    fixture.componentRef.setInput('item', { name: 'Ramen', price: 980 });
    fixture.componentRef.setInput('quantity', 2);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.total').textContent).toBe('2 × 980 = 1960 yen');
  });

  it('emits an order on click', async () => {
    const fixture = TestBed.createComponent(OrderCard);
    fixture.componentRef.setInput('item', { name: 'Gyoza', price: 450 });
    const orders: Order[] = [];
    fixture.componentInstance.ordered.subscribe((order) => orders.push(order));
    await fixture.whenStable();

    fixture.nativeElement.querySelector('button').click();

    expect(orders).toEqual([{ name: 'Gyoza', quantity: 1 }]);
  });

  it('works inside a host component', async () => {
    @Component({
      imports: [OrderCard],
      template: `<app-order-card [item]="item" (ordered)="last = $event" />`,
    })
    class Host {
      item = { name: 'Mochi', price: 300 };
      last: Order | null = null;
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();

    fixture.debugElement
      .query(By.directive(OrderCard))
      .query(By.css('button'))
      .nativeElement.click();

    expect(fixture.componentInstance.last).toEqual({ name: 'Mochi', quantity: 1 });
  });
});
