## Definition

Angular [[template|templates]] are not JavaScript, so something must compile them. **[[aot-compilation|AOT]] (Ahead-of-Time)** compilation does it during `ng build`: the browser gets ready-made code and never sees the compiler. **JIT (Just-in-Time)** compilation does it in the browser: the page downloads `@angular/compiler` and compiles each template at runtime. Both use the same **Ivy** compiler, which turns a template into a `ɵcmp` definition with a template function made of small instructions (`ɵɵtext`, `ɵɵadvance`…). AOT is the default since Angular 9 and the only option for production apps today.

## Example

```ts
// what the compiler made of <p>Hello, {{ name() }}!</p> (JIT, in the demo)
static ɵcmp = ɵɵdefineComponent({ type: JitCard, decls: 2, vars: 1,
  template: function JitCard_Template(rf, ctx) {
    if (rf & 1) {                  // create mode: build the DOM once
      ɵɵdomElementStart(0, 'p'); ɵɵtext(1); ɵɵdomElementEnd();
    }
    if (rf & 2) {                  // update mode: on every change detection
      ɵɵadvance();
      ɵɵtextInterpolate1('Hello, ', ctx.name(), '!');
    }
  } });
```

## Key points

- **Measured in the demo:**

  | Measured                                           | Result                                                   |
  | -------------------------------------------------- | -------------------------------------------------------- |
  | `GreetingCard.ɵcmp`, written by AOT                | template is a function, `decls: 3`, `vars: 2`            |
  | `@angular/compiler` in the page at the start       | no, in both builds                                       |
  | Downloading the compiler (one lazy file)           | 3.77 MB in development, 521.07 kB minified in production |
  | The same template compiled with JIT                | `decls: 3`, `vars: 2`: the same definition as AOT        |
  | A typo, `{{ nmae() }}`                             | JIT compiles it; the error would come only when it runs  |
  | A broken tag, `</div>` closing a `<p>`             | `Unexpected closing tag "div"`                           |
  | `Component()` called at runtime (an earlier draft) | initial bundle 589.47 kB instead of 536.92 kB            |

- **AOT wins on every point:** no compiler download, no compile time on each load, smaller [[bundle|bundles]], and template errors fail the build instead of the user's page.
- **AOT type-checks templates.** With `strictTemplates` (on in new projects), `{{ nmae() }}` is a build error. JIT only parses the template, so the typo reaches the user.
- `decls` is how many slots the view needs (elements, text, blocks); `vars` is how many bindings it checks on each [[change-detection|change detection]].
- **Create and update modes:** `rf & 1` builds the [[dom|DOM]] once, `rf & 2` updates the bindings. This is why Ivy is fast: no template parsing at runtime, just function calls.
- Without the compiler, a [[component|component]] that needs JIT throws: `The component 'X' needs to be compiled using the JIT compiler, but '@angular/compiler' is not available.`
- JIT still exists for special cases: some test setups and apps that build templates at runtime from strings (rare, and slow).

## Say it like this

"AOT means the Angular compiler turns templates into JavaScript during ng build, so the browser only runs ready code. JIT means the browser downloads the compiler and compiles templates at runtime. Both use Ivy and give the same output: in the demo, a template compiled in the browser had the same decls and vars as the AOT version. But the compiler cost 521 kilobytes in production, a typo compiled without any error, and adding one runtime decorator grew the initial bundle by 53 kilobytes."
