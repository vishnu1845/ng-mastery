## Definition

**Vitest** is the test runner of new Angular projects since v21 (`ng test` with the `@angular/build:unit-test` builder). A test file groups tests with **`describe()`**, writes each test with **`it()`** (or `test()`), and checks values with **`expect(value)`** plus a **matcher** like `toBe()` or `toEqual()`. **`vi`** makes test doubles: `vi.fn()` records calls, `vi.spyOn()` watches a real method. With `globals: true` (Angular's default) you don't import any of them.

## Example

```ts
describe('matchers', () => {
  it('toEqual compares the content', () => {
    expect({ name: 'Naruto', rank: 'Genin' }).toEqual({ name: 'Naruto', rank: 'Genin' });
  });

  it('vi.fn() records every call', () => {
    const notify = vi.fn();
    ['Goku', 'Vegeta'].forEach((name) => notify(name));

    expect(notify).toHaveBeenCalledTimes(2);
    expect(notify).toHaveBeenLastCalledWith('Vegeta');
  });
});
```

## Key points

- **Measured in the demo** (Vitest's own `expect` and `vi`, so the messages are exactly what `ng test` prints):

  | Measured                                                     | Result                                                                                         |
  | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
  | This site's `test` target                                    | builder `@angular/build:unit-test`, runner vitest `^5.0.0`, `test:ci`: `ng test --watch=false` |
  | `toBe` on two equal objects                                  | fails: `expected { name: 'Naruto' } to be { name: 'Naruto' } // Object.is equality`            |
  | `toEqual` on the same objects                                | passes                                                                                         |
  | `toEqual` vs `toStrictEqual` with an extra `rank: undefined` | `toEqual` passes, `toStrictEqual` fails                                                        |
  | `expect(0.1 + 0.2).toBe(0.3)`                                | fails: `expected 0.30000000000000004 to be 0.3`; `toBeCloseTo(0.3)` passes                     |
  | `expect(JSON.parse('{')).toThrow()`                          | the error escapes before `expect` runs; wrap it: `expect(() => …).toThrow()`                   |
  | `vi.fn()` called with Goku, Vegeta                           | `mock.calls`: `[["Goku"],["Vegeta"]]`                                                          |
  | `vi.spyOn(Math, 'random').mockReturnValue(0.5)`              | returns 0.5, and the real one is back after `mockRestore()`                                    |

- **`toBe`** compares with `Object.is`: right for numbers, strings, booleans and "the same object". **`toEqual`** compares the content, deeply. **`toStrictEqual`** also checks `undefined` keys and class types.
- Other common matchers: `toContain` (arrays, strings), `toMatch` (regex), `toBeNull`, `toBeDefined`, `toHaveLength`, `toThrow`, `toHaveBeenCalledWith`. `.not` flips any of them.
- `vi.fn()` is a fake function; `mockReturnValue`, `mockResolvedValue` and `mockImplementation` decide what it returns. `vi.spyOn(object, 'method')` replaces a real method and still calls it unless you mock the result.
- `beforeEach` / `afterEach` run around every test; `beforeAll` / `afterAll` once per `describe`.
- `ng test` runs in **jsdom** by default (a fake [[dom|DOM]] in Node). Set `browsers` in [[angular-json|`angular.json`]] to run in a real browser through Playwright or WebdriverIO.
- Options live on the `test` target: `watch`, `include`, `coverage`, `setupFiles`, `providersFile`, `runnerConfig` (your own `vitest.config.ts`).

## Say it like this

**Q: What is Vitest, and what are describe, it and expect?**

"Since version 21, ng test runs Vitest. describe groups tests, it is one test, and expect with a matcher checks a value. toBe compares by reference, so for objects I use toEqual. For fakes, vi.fn records calls, and vi.spyOn watches or replaces a real method."
