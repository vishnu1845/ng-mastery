import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import {
  applyWhen,
  disabled,
  form,
  FormField,
  FormRoot,
  hidden,
  readonly,
  required,
} from '@angular/forms/signals';

export interface Order {
  delivery: 'pickup' | 'ship';
  address: { street: string; city: string };
  gift: boolean;
  giftMessage: string;
  coupon: string;
  couponLocked: boolean;
}

// CONDITIONAL LOGIC: rules that switch on and off with the model
@Component({
  selector: 'app-order-form',
  imports: [FormField, FormRoot, JsonPipe],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  templateUrl: './order-form.html',
})
export class OrderForm {
  readonly model = signal<Order>({
    delivery: 'pickup',
    address: { street: '', city: '' },
    gift: false,
    giftMessage: '',
    coupon: 'KONOHA10',
    couponLocked: true,
  });

  readonly order = form(this.model, (path) => {
    // HIDDEN: no address for pickup (the template still decides whether to show it)
    hidden(path.address, ({ valueOf }) => valueOf(path.delivery) === 'pickup');

    // APPLYWHEN: a whole set of rules only for shipping
    applyWhen(
      path.address,
      ({ valueOf }) => valueOf(path.delivery) === 'ship',
      (address) => {
        required(address.street);
        required(address.city);
      },
    );

    // DISABLED, WITH A REASON: the message only makes sense for a gift
    disabled(path.giftMessage, ({ valueOf }) =>
      valueOf(path.gift) ? false : 'Tick "gift" first.',
    );
    required(path.giftMessage, { when: ({ valueOf }) => valueOf(path.gift) });

    // READONLY: shown, focusable, not editable
    readonly(path.coupon, ({ valueOf }) => valueOf(path.couponLocked));
  });
}
