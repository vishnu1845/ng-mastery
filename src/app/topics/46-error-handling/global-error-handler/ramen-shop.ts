import { Component, effect, OnInit, signal } from '@angular/core';

/** A small shop with three bugs: one in a click handler, one in the template, one in an effect. */
@Component({
  selector: 'app-ramen-shop',
  template: `
    <p class="line">Menu: {{ menu() }} · orders: {{ orders() }} · price: {{ price() }} ryo</p>
    <div class="row">
      <button type="button" (click)="order()">Order (click throws)</button>
      <button type="button" (click)="broken.set(true)">Break the menu (template throws)</button>
      <button type="button" (click)="price.set(-1)">Price -1 (effect throws)</button>
      <button type="button" (click)="fix()">Fix everything</button>
    </div>
  `,
})
export class RamenShop {
  readonly orders = signal(0);
  readonly price = signal(800);
  readonly broken = signal(false);
  readonly dish = signal('Shoyu ramen');

  constructor() {
    effect(() => {
      if (this.price() < 0) throw new Error("A price can't be negative");
    });
  }

  order(): void {
    this.orders.update((count) => count + 1);
    throw new Error('The kitchen is closed');
  }

  menu(): string {
    if (this.broken()) throw new Error('The menu broke');
    return this.dish();
  }

  fix(): void {
    this.broken.set(false);
    this.price.set(800);
  }
}

/** Throws in ngOnInit, to see what happens when the app starts. */
@Component({ selector: 'app-broken-start', template: '<p>Started</p>' })
export class BrokenStart implements OnInit {
  ngOnInit(): void {
    throw new Error('ngOnInit broke');
  }
}
