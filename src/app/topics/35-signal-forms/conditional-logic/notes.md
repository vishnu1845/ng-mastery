## Definition

[[signal-forms|Signal Forms]] switch field behaviour with **logic rules** that react to the model: **`disabled(path, fn)`** (not editable, not validated; return a string to give a **reason**), **`hidden(path, fn)`** (ignored by validation and state; the [[template|template]] decides whether to render it), **`readonly(path, fn)`** (shown but not editable) and **`applyWhen(path, fn, rules)`** (a whole set of rules only when a condition holds). Single rules also take **`when`**. Every condition reads other fields with `valueOf()`, so it updates by itself.

## Example

```ts
form(this.model, (path) => {
  // no address for pickup
  hidden(path.address, ({ valueOf }) => valueOf(path.delivery) === 'pickup');

  // address rules only when shipping
  applyWhen(
    path.address,
    ({ valueOf }) => valueOf(path.delivery) === 'ship',
    (address) => {
      required(address.street);
      required(address.city);
    },
  );

  // disabled, with a reason the template can show
  disabled(path.giftMessage, ({ valueOf }) => (valueOf(path.gift) ? false : 'Tick "gift" first.'));
  required(path.giftMessage, { when: ({ valueOf }) => valueOf(path.gift) });

  readonly(path.coupon, ({ valueOf }) => valueOf(path.couponLocked));
});
```

<!-- prettier-ignore -->
```html
@if (!order.address().hidden()) { …address inputs… } @for (reason of
order.giftMessage().disabledReasons(); track $index) {
  <p>{{ reason.message }}</p>
}
```

## Key points

- **Measured in the demo:**

  | Case                                               | Result                                                                                     |
  | -------------------------------------------------- | ------------------------------------------------------------------------------------------ |
  | Pickup (on load)                                   | address `hidden()` true; street errors 0; fieldset not rendered; form valid                |
  | Delivery "ship", address empty                     | hidden false; street `[required]`; form invalid                                            |
  | Gift message, gift off                             | `disabled()` true; reason "Tick \"gift\" first."; `input.disabled` true; errors 0          |
  | Model gift message "Happy birthday" while disabled | **still in `order().value()`**                                                             |
  | Gift on, message empty                             | enabled; `[required]`                                                                      |
  | Coupon locked                                      | `readonly()` true; `input.readOnly` true; **a forced input event still changed the model** |

- **Disabled values stay in the value.** Unlike [[reactive-form|reactive forms]] (where `value` drops disabled controls), the model always holds every field. Leave fields out yourself when sending, if the server shouldn't get them.
- **`hidden` doesn't remove anything from the page:** it removes the field from validation and from the form's state; render it with `@if (!field().hidden())`.
- **`readonly` is the browser's `readOnly`:** users can't type, but code (or a script firing events) can still change the value. Don't treat it as security.
- **Conditions are reactive:** they re-evaluate when the fields they read change. No [[value-changes|`valueChanges`]] subscriptions, no `enable()`/`disable()` calls.

## Say it like this

"Signal Forms switch behaviour with logic rules that react to the model: disabled, hidden, readonly, applyWhen for a group of rules, and the when option on single rules. Each condition reads other fields, so it updates by itself, with no subscriptions. In my demo the address was hidden and not validated for pickup, then required when shipping. A disabled gift message showed its reason, and unlike reactive forms its value stayed in the form value. Readonly only sets the input's readOnly attribute, so code can still change the value."
