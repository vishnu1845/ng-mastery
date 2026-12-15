import { Component, computed, input, output } from '@angular/core';

export interface MenuItem {
  name: string;
  price: number;
}

export interface Order {
  name: string;
  quantity: number;
}

/** A menu card: a required input, an optional one, and an output. */
@Component({
  selector: 'app-order-card',
  template: `
    <h4 class="name">{{ item().name }}</h4>
    <p class="total">{{ quantity() }} × {{ item().price }} = {{ total() }} yen</p>
    <button type="button" (click)="order()">Order</button>
  `,
})
export class OrderCard {
  readonly item = input.required<MenuItem>();
  readonly quantity = input(1);
  readonly ordered = output<Order>();
  protected readonly total = computed(() => this.item().price * this.quantity());

  order(): void {
    this.ordered.emit({ name: this.item().name, quantity: this.quantity() });
  }
}
