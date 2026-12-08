import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../../32-template-driven-forms/_shared/mount';
import { Order, OrderForm } from './order-form';

const set = (box: Mounted<OrderForm>, change: Partial<Order>) =>
  box.instance.model.update((order) => ({ ...order, ...change }));

/** disabled, hidden, readonly and applyWhen, measured. */
@Component({
  imports: [CaseList, OrderForm],
  selector: 'app-conditional-logic-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './conditional-logic-demo.html',
})
export default class ConditionalLogicDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: 'Pickup (on load): address hidden? required? form valid?',
      run: () =>
        measure(OrderForm, this.env, (box) => {
          const order = box.instance.order;
          return `address hidden ${order.address().hidden()} · street errors ${order.address.street().errors().length} · fieldset rendered ${!!box.host.querySelector('fieldset')} · valid ${order().valid()}`;
        }),
    },
    {
      code: "delivery = 'ship', address empty",
      run: () =>
        measure(OrderForm, this.env, async (box) => {
          set(box, { delivery: 'ship' });
          await box.settle();
          const order = box.instance.order;
          return `address hidden ${order.address().hidden()} · street errors ${JSON.stringify(
            order.address
              .street()
              .errors()
              .map((e) => e.kind),
          )} · valid ${order().valid()}`;
        }),
    },
    {
      code: 'Gift message on load (gift off)',
      run: () =>
        measure(OrderForm, this.env, (box) => {
          const message = box.instance.order.giftMessage();
          const input = box.host.querySelector<HTMLInputElement>('#co-message')!;
          return `disabled ${message.disabled()} · reasons ${JSON.stringify(message.disabledReasons().map((r) => r.message))} · input.disabled ${input.disabled} · errors ${message.errors().length}`;
        }),
    },
    {
      code: "Gift message: model says 'Happy birthday', then disabled: is it still in the value?",
      run: () =>
        measure(OrderForm, this.env, (box) => {
          set(box, { giftMessage: 'Happy birthday' });
          const order = box.instance.order;
          return `disabled ${order.giftMessage().disabled()} · order().value().giftMessage "${order().value().giftMessage}"`;
        }),
    },
    {
      code: 'gift = true, message empty',
      run: () =>
        measure(OrderForm, this.env, async (box) => {
          set(box, { gift: true });
          await box.settle();
          const message = box.instance.order.giftMessage();
          return `disabled ${message.disabled()} · errors ${JSON.stringify(message.errors().map((e) => e.kind))}`;
        }),
    },
    {
      code: 'Coupon locked: the input, and typing into it',
      run: () =>
        measure(OrderForm, this.env, async (box) => {
          const input = box.host.querySelector<HTMLInputElement>('#co-coupon')!;
          const attr = input.readOnly;
          input.value = 'HACKED';
          input.dispatchEvent(new Event('input'));
          await box.settle();
          return `readonly() ${box.instance.order.coupon().readonly()} · input.readOnly ${attr} · disabled ${input.disabled} · model coupon after a forced input event "${box.instance.model().coupon}"`;
        }),
    },
  ];
}
