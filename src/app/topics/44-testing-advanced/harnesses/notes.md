## Definition

A **[[component|component]] harness** is a small class that gives tests an API for a component: `getName()`, `getTotal()`, `order()`, instead of CSS selectors and clicks. It comes from `@angular/cdk/testing`: extend **`ComponentHarness`**, set `hostSelector`, and use `locatorFor()` to find inner elements. In a test, **`TestbedHarnessEnvironment.loader(fixture)`** finds harnesses, and every harness method waits for Angular to be stable by itself. Angular Material ships harnesses for all its components.

## Example

```ts
export class OrderCardHarness extends ComponentHarness {
  static hostSelector = 'app-order-card';
  private readonly button = this.locatorFor('button');

  async order(): Promise<void> {
    await (await this.button()).click();
  }
}

// in the test
const loader = TestbedHarnessEnvironment.loader(fixture);
const gyoza = await loader.getHarness(OrderCardHarness.with({ name: 'Gyoza' }));
await gyoza.order();
```

## Key points

- **Measured in the demo** (the CDK's real harness loader on `MenuBoard`):

  | Measured                                               | Result                                                                                                                                                                               |
  | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | `getAllHarnesses(OrderCardHarness)`, `getName()`       | 2 cards: Ramen, Gyoza                                                                                                                                                                |
  | `getHarness(OrderCardHarness.with({ name: 'Gyoza' }))` | `"1 × 450 = 450 yen"`                                                                                                                                                                |
  | `ramen.order()`, then read the page                    | `"Last order: Ramen"` with no `whenStable()` call                                                                                                                                    |
  | `with({ name: 'Sushi' })`: no such card                | `Failed to find element matching one of the following queries: (_OrderCardHarness with host element matching selector: "app-order-card" satisfying the constraints: name = "Sushi")` |
  | `getHarnessOrNull(…Sushi)` · `hasHarness(…name: /^R/)` | `null` · `true`                                                                                                                                                                      |

- **Why harnesses:** when the component's [[dom|DOM]] changes, you fix one harness instead of fifty tests. Tests read like what a user does.
- **Harnesses wait for you:** every call waits for stability, so tests need no `whenStable()` between steps.
- **Filters** with `HarnessPredicate` find one instance among many: `with({ name: 'Gyoza' })`, strings or regexes.
- The same harness runs in [[unit-test|unit tests]] ([[testbed|TestBed]]) and in [[end-to-end-test|end-to-end tests]] (the CDK has a Selenium WebDriver environment).
- **Material harnesses:** `MatButtonHarness`, `MatInputHarness`, `MatSelectHarness`… from `@angular/material/<component>/testing`.

## Say it like this

**Q: What is a component harness?**

"A component harness is a test API for a component, with methods like getName or order instead of CSS selectors. I extend ComponentHarness from the CDK and load it in tests with TestbedHarnessEnvironment. Harness calls wait for Angular by themselves, and tests don't break when the HTML changes."
