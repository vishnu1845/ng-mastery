## Definition

**[[bundle-budget|Budgets]]** are size limits in [[angular-json|`angular.json`]] that `ng build` checks after every production build. Each budget has a **type** (what to measure: `initial`, `anyComponentStyle`, `bundle`, `anyScript`, `all`…) and limits: `maximumWarning` prints a warning, `maximumError` fails the build with exit code 1. There are `minimum…` limits too, and a `baseline` for limits in percent. Budgets measure the **raw size** ([[minification|minified]], not gzipped), with 1 kB = 1000 bytes. They stop a team from shipping a much bigger app without noticing.

## Example

```json
"production": {
  "budgets": [
    { "type": "initial", "maximumWarning": "560kB", "maximumError": "1MB" },
    { "type": "anyComponentStyle", "maximumWarning": "4kB", "maximumError": "8kB" },
    { "type": "bundle", "name": "admin", "maximumWarning": "100kB" }
  ]
}
```

## Key points

- **Measured in the demo:** this site's initial [[bundle|bundle]], recomputed in the browser (main, every [[chunk|chunk]] it imports statically, and the global styles).

  | Measured                                 | Result                                                              |
  | ---------------------------------------- | ------------------------------------------------------------------- |
  | Initial bundle in production             | 17 files, 551.09 kB: the same total `ng build` printed              |
  | Against this site's budget (560kB / 1MB) | no warning, no error, 8.91 kB of room                               |
  | With 500kB / 520kB                       | a warning and an error, "not met by 51.09 kB" and "31.09 kB"        |
  | Units: `550kB`, `550KB`, `550`, `1MB`    | 550,000 · 550,000 · 550 (bytes!) · 1,000,000                        |
  | `10%` with a `500kB` baseline            | 550,000 bytes                                                       |
  | `minimumWarning: '600kB'`                | "failed to meet minimum budget … not met by 48.91 kB"               |
  | A real `ng build` with 500kB / 520kB     | `✘ [ERROR] bundle initial exceeded maximum budget.` and exit code 1 |

- **The exact message:** `bundle initial exceeded maximum budget. Budget 500.00 kB was not met by 36.92 kB with a total of 536.92 kB.` Warnings start with `▲ [WARNING]`, errors with `✘ [ERROR]`.
- **Gotcha:** a number with no unit means bytes. `"maximumWarning": "550"` warns at 550 bytes, so every build warns.
- **Gotcha:** units are case-insensitive and decimal: `1MB` is 1,000,000 bytes, not 1,048,576.
- **Raw, not transfer size:** the build table also shows the gzip estimate (151 kB here), but budgets use the raw size.
- `anyComponentStyle` checks each [[component|component]] stylesheet on its own. It caught this topic's shared stylesheet at 4.25 kB; we split it into two files.
- Budgets live in the `production` configuration, so `ng serve` never checks them. Run `ng build` in CI to enforce them.
- Interview angle: "How do you stop bundle growth?" Budgets in CI, [[lazy-loading|lazy loading]], [[defer-block|`@defer`]], and checking the build table on each change.

## Say it like this

"Budgets are size limits in angular.json that ng build checks after every production build. Each one has a type, like initial or anyComponentStyle, and a warning limit and an error limit; the error fails the build. They use raw minified size and 1 kilobyte means 1000 bytes, and a value without a unit means bytes. In the demo, the initial bundle was 551.09 kilobytes, under our 560 kilobyte warning, and a budget of 500 and 520 gave both a warning and an error."
