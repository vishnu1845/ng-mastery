## Definition

**Arrange, Act, Assert** (AAA) is the shape of a clear test. **Arrange** sets up the world (create the object, fill in data, fake the [[service|services]]). **Act** does the one thing you test. **Assert** checks the result with `expect`. Each test checks one behaviour, gets a fresh setup from `beforeEach`, and never depends on another test.

## Example

```ts
describe('TodoList', () => {
  let list: TodoList;

  beforeEach(() => {
    list = new TodoList();
  });

  it('counts a completed todo as done', () => {
    // Arrange
    list.add('Train with Kakashi');
    list.add('Eat ramen');

    // Act
    list.complete('Eat ramen');

    // Assert
    expect(list.open()).toBe(1);
  });
});
```

## Key points

- **Measured in the demo:**

  | Measured                                              | Result                                                                  |
  | ----------------------------------------------------- | ----------------------------------------------------------------------- |
  | The 3 tests, each with a fresh list from `beforeEach` | 3 passed, 0 failed                                                      |
  | The same tests sharing one list, in two orders        | count first: 1 passed, 1 failed; trim first: 1 passed, 1 failed         |
  | Two asserts in one test, the first fails              | 0 lines after it ran; the report only shows `expected 2 to be 3`        |
  | `expect.soft()` outside a Vitest test                 | throws: `expect.soft() can only be used inside a test`                  |
  | `expect(list.add('   ')).toThrow()`                   | the test fails with `A todo needs a title`: wrap the call in a function |

- **Shared state makes tests depend on each other.** With one list for both tests, whichever test ran second failed, in either order. `beforeEach` gives every test a clean start.
- The first failing `expect` stops the test, so later checks never run. Keep one behaviour per test; several `expect`s are fine when they check the same behaviour. `expect.soft()` keeps going and reports all failures, but only inside a real test.
- **Name tests as sentences:** `it('counts a completed todo as done')`. A failing name should say what is broken without reading the code.
- Keep **Act** to one line. If you need many actions, the test probably checks too much.
- **Given, When, Then** is the same idea with different words (from BDD).
- Avoid logic in tests (loops, ifs). A test that needs its own tests is too clever.

## Say it like this

"I write every test in three steps: arrange the setup, act once, then assert with expect. Each test checks one behaviour and gets a fresh object from beforeEach, so tests never depend on each other. The demo showed why: when two tests shared one todo list, the second one failed in either order. It also showed that the first failing expect stops the test, so nothing after it runs, and that a throwing call must be wrapped in a function before toThrow can catch it."
