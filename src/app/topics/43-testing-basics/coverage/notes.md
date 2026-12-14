## Definition

**Code coverage** measures which parts of your code the tests ran: **statements**, **branches** (each side of an `if`, `?:`, `&&`, `??`), **functions** and **lines**. Run `ng test --coverage` (it needs `@vitest/coverage-v8` or `@vitest/coverage-istanbul` installed) and you get a table in the terminal plus an HTML report in `coverage/`. Coverage shows what is **not** tested. It cannot show that the tested code is checked well.

## Example

```bash
npm i -D @vitest/coverage-v8
ng test --watch=false --coverage
```

```json
"test": {
  "builder": "@angular/build:unit-test",
  "options": {
    "coverageReporters": ["text-summary", "html"],
    "coverageThresholds": { "statements": 80, "branches": 80 }
  }
}
```

## Key points

- **Measured in the demo** (a hand-instrumented copy of `shippingFee`, with a counter on every statement and branch, the way coverage tools do it):

  | Tests run                                              | Result                                                                    |
  | ------------------------------------------------------ | ------------------------------------------------------------------------- |
  | Only "adds 800 yen for express"                        | statements 83.33% (5/6), branches 50% (3/6), functions 100% (1/1)         |
  | "is free from 3000 yen" + "adds 800 yen for express"   | statements 83.33% (5/6), branches 83.33% (5/6)                            |
  | All 3 tests of `shipping-fee.spec.ts`                  | 100% statements, branches and functions, 3 passed                         |
  | A bug (express adds 0 yen): the real tests             | 1 failed                                                                  |
  | The same bug: a test that calls everything, checks nothing | 0 failed, and still 100% statements, branches and functions           |

- **Branches tell more than lines.** One test ran 5 of 6 statements but only half of the paths: the free-shipping side and the "not express" side never ran.
- **100% coverage is not 100% tested.** A test with no `expect` reached every line and every branch and still passed with a wrong fee. Coverage counts what ran, not what was checked.
- Use coverage to **find untested code**, mostly branches in business rules. Don't chase 100%: the last few percent are often getters and error paths that are not worth a test.
- **`coverageThresholds`** make `ng test` fail when coverage drops below a limit, which keeps it from sliding in CI.
- Narrow the report with `coverageInclude` / `coverageExclude` (for example, skip `*.routes.ts` or generated code).
- The two providers: **V8** uses the counters built into the JavaScript engine (fast); **istanbul** rewrites the code with counters like the demo (older and slower, slightly different numbers).

## Say it like this

"Coverage tells me which statements, branches and functions my tests ran. I run ng test with coverage and read the branch number first, because it shows paths I never tried. But coverage only counts what ran, not what was checked. In the demo, one test covered 83 percent of statements but only half of the branches. With a bug that charged zero for express shipping, a test that called every path without any expect still had 100 percent coverage and passed, while the real tests failed."
