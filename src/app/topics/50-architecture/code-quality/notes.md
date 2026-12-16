## Definition

Three tools keep an Angular codebase consistent and catch bugs before they run. **Strict [[typescript|TypeScript]]** finds type errors at build time; in TypeScript 6 `strict` is on by default, and `ng new` adds four extra checks on top. **ESLint** (with **typescript-eslint** and **angular-eslint**, added by `ng add angular-eslint`) finds risky or non-standard code: `any`, unused variables, wrong name prefixes, empty [[lifecycle-hook|lifecycle hooks]], inaccessible [[template|templates]]. **Prettier** formats every file the same way, so reviews are about logic, not spaces. Run all three in the editor, in a pre-commit hook and in CI.

## Example

```json
// tsconfig.json from ng new (v22): strict is not written because it's the default
{
  "compilerOptions": {
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  },
  "angularCompilerOptions": {
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true
  }
}
```

```js
// eslint.config.js (this site's): TypeScript rules plus Angular's, for .ts and .html files
module.exports = defineConfig([
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
  },
]);
```

```json
// package.json
"lint": "ng lint",
"format": "prettier --write \"src/**/*.{ts,html,scss}\"",
"format:check": "prettier --check \"src/**/*.{ts,html,scss}\""
```

## Key points

- **Measured in the demo** (TypeScript 6.0.3, ESLint 10 and Prettier 3.9, run on small snippets during this site's build):

  | Measured                                                                                      | Result                                                                                                                                                       |
  | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | `ng new`'s `tsconfig.json`                                                                    | no `"strict"` key · extra checks: `noImplicitOverride`, `noPropertyAccessFromIndexSignature`, `noImplicitReturns`, `noFallthroughCasesInSwitch`              |
  | `function total(order) {…}` with `strict: false` · TS defaults · `ng new`                     | none · TS7006 · TS7006                                                                                                                                       |
  | `let guest: string = null` and `const count: number = bowls.get('Naruto')`                    | none · TS2322 · TS2322 (both)                                                                                                                                |
  | `prices.miso` on a `Record`, a method without `override`, a missing `return`                  | TS defaults: none · `ng new`: TS4111, TS4114, TS7030                                                                                                         |
  | ESLint: `price(order: any)` with an unused `const`                                            | `@typescript-eslint/no-explicit-any` · `@typescript-eslint/no-unused-vars`                                                                                   |
  | ESLint: selector `'ramen-card'`, `standalone: false`, `@Output() onOrder`, empty `ngOnInit()` | `component-selector` · `prefer-standalone` · `no-output-on-prefix` · `use-lifecycle-interface` (warning) · `no-empty-lifecycle-method` · `no-empty-function` |
  | ESLint on a template: `<img>` without `alt`, `<div (click)>`                                  | `template/alt-text` · `template/click-events-have-key-events` · `template/interactive-supports-focus`                                                        |
  | Prettier with this site's `.prettierrc`, a one-line object and `@for`                         | 1 line → 6 lines, single quotes · 1 line → 5 lines · a second run changes nothing                                                                            |

- **TypeScript 6 made `strict` the default**, so a project must now write `"strict": false` to turn it off. `strict` covers `noImplicitAny` (TS7006), `strictNullChecks` (TS2322 for `null` and for `Map.get()`, which returns `number | undefined`) and more. The four extra flags are not part of `strict`.
- **Angular's own strictness:** `strictTemplates` is on by default in v22 (the compiler treats only `false` as off), so templates are type-checked like code. `strictInjectionParameters` reports constructor parameters it can't inject.
- **ESLint finds what types can't:** bad patterns (`any`, `on`-prefixed outputs, empty hooks), style-guide names, and [[accessibility|accessibility]] in templates. `ng lint` runs it; fix what's safe with `--fix`.
- **Prettier and ESLint don't fight** when ESLint only reports logic and Prettier owns formatting (no stylistic lint rules for spaces or quotes). Prettier's `angular` parser formats `@if`/`@for` blocks.
- **Make it automatic:** editor format on save, a pre-commit hook (husky + lint-staged) for changed files, and CI running `format:check`, `lint`, the type check and tests on every push. This site's CI runs exactly that.

## Say it like this

"I use three tools. Strict TypeScript catches type errors at build time; TypeScript 6 has strict on by default, and ng new adds checks like noImplicitOverride. ESLint with angular-eslint catches risky patterns, wrong names and inaccessible templates. Prettier formats everything the same way, so reviews are about logic. They run on save, in a pre-commit hook and in CI. In the demo, a parameter without a type was fine with strict false but failed with the defaults, and a clickable div broke two template rules."
