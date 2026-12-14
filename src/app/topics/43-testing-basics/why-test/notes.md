## Definition

A **unit test** is a small piece of code that calls one unit of your app (a function, a class, a [[component|component]]) with known input and checks the output. Tests are cheap to run, so you run them on every save and in CI. Their real job is to catch **regressions**: a change, often a "small cleanup", that breaks something that used to work. Angular projects run them with `ng test`, which uses [[vitest|Vitest]] since v21.

## Example

```ts
import { cartTotal } from './cart-total';

describe('cartTotal', () => {
  it('adds price × quantity', () => {
    expect(cartTotal([{ name: 'Ramen', price: 980, quantity: 3 }])).toBe(2940);
  });

  it('takes a percent coupon off', () => {
    expect(cartTotal([{ name: 'Gyoza', price: 450, quantity: 2 }], 10)).toBe(810);
  });
});
```

## Key points

- **Measured in the demo** (the four tests of `cart-total.spec.ts`, run with Vitest's real `expect` in your browser):

  | Measured                                                | Result                                                                  |
  | ------------------------------------------------------- | ----------------------------------------------------------------------- |
  | The 4 tests against `cartTotal`                         | 4 passed, 0 failed                                                      |
  | The same tests after a refactor that dropped `quantity` | 2 passed, 2 failed: `expected 980 to be 2940`, `expected 405 to be 810` |
  | Clicking through the shop with 1 bowl of each           | original 1430 yen, refactored 1430 yen: the bug is invisible            |
  | Time for the 4 tests                                    | under 50 ms                                                             |

- The refactor looked harmless and gave the same total for a cart with one of each item. Only the test with `quantity: 3` caught it. A good test picks inputs where a bug would show.
- **What to unit test:** logic with rules (prices, validation, formatting), [[service|services]], [[pipe|pipes]], and components' behaviour (what shows after a click). **What not to:** Angular itself, private details, or things a type checker already checks.
- **The test pyramid:** many fast unit tests, fewer integration tests, a few slow end-to-end tests (Playwright, Cypress). This site has all three: Vitest unit tests, plus Playwright specs that run every "Measured" case in a real browser.
- A failing test tells you **what** broke and **where**: the test name, the expected and the received value. That is faster than finding the bug from a user report.
- Tests also document the code: `it('takes a percent coupon off')` says what the function promises.
- Interview angle: tests give you the courage to refactor. Without them, every change is a guess.

## Say it like this

"A unit test calls one small piece of my code with known input and checks the result, so I can run hundreds of them in seconds on every change. Their main value is catching regressions, when a cleanup quietly breaks something. In the demo, a refactor dropped the quantity from a cart total. Clicking through with one of each item showed the same 1430 yen, so nobody would notice, but two of the four tests failed at once with expected 2940, received 980."
