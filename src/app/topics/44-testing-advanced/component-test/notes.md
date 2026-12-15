## Definition

A **[[component|component]] test** renders one component with [[testbed|TestBed]] and checks it from the outside: set its **inputs** with `fixture.componentRef.setInput()`, listen to its **outputs** by subscribing to them, click buttons in the [[dom|DOM]], and read the text after `await fixture.whenStable()`. When the way a parent uses the component matters, write a tiny **host component** in the test that binds the inputs and outputs in a [[template|template]], just like real code.

## Example

```ts
it('emits an order on click', async () => {
  const fixture = TestBed.createComponent(OrderCard);
  fixture.componentRef.setInput('item', { name: 'Gyoza', price: 450 });
  const orders: Order[] = [];
  fixture.componentInstance.ordered.subscribe((order) => orders.push(order));
  await fixture.whenStable();

  fixture.nativeElement.querySelector('button').click();

  expect(orders).toEqual([{ name: 'Gyoza', quantity: 1 }]);
});
```

## Key points

- **Measured in the demo** (the real TestBed, in a [[bundle|bundle]] of its own like `ng test` builds):

  | Measured                                                    | Result                                                                                                         |
  | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
  | No value for the required `item` input, then `whenStable()` | rejects: `NG0950: Input "item" is required but no value is available yet.`                                     |
  | `setInput('item', Ramen)`, `setInput('quantity', 2)`        | `"2 × 980 = 1960 yen"`                                                                                         |
  | `setInput('price', 980)`: not an input                      | nothing thrown; a console error `NG0303: Can't set value of the 'price' input on the '_OrderCard' component`   |
  | Subscribe to `ordered`, click twice                         | `[{"name":"Gyoza","quantity":1},{"name":"Gyoza","quantity":1}]`                                                |
  | A host component with `[quantity]="3"` and `(ordered)`      | `By.directive(OrderCard)` finds the child; `"3 × 300 = 900 yen"`; the host got `{"name":"Mochi","quantity":3}` |

- **Set required inputs before the first render.** Otherwise the template reads `item()` and NG0950 fails the test.
- A typo in `setInput()` does **not** fail the test: Angular only logs NG0303 to the console in development. Check the screen, not just "no error".
- **Outputs made with [[output|`output()`]]** have `subscribe()`; collect the values in an array and compare with `toEqual`.
- **Host components** test the real binding syntax (`[item]`, `(ordered)`), [[content-projection|content projection]] and how a parent sees the component. Define them inside the spec file.
- Query the DOM by what users see (text, buttons, roles) more than by CSS classes; classes change during refactors.
- `By.directive(OrderCard)` finds child components and gives you their `componentInstance` and [[injector|injector]].

## Say it like this

"I test a component from the outside, the way its parent uses it. I set inputs with componentRef setInput, subscribe to outputs, click real buttons and read the DOM after whenStable. For the bindings themselves I write a small host component in the spec. The demo showed two traps: leaving a required input empty fails with NG0950 when the template reads it, and setting an input that does not exist throws nothing, Angular just logs NG0303, so the test only fails if it checks the screen."
