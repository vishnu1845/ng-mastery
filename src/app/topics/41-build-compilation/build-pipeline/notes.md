## Definition

`ng build` turns your [[typescript|TypeScript]], [[template|templates]] and styles into a few plain files a browser can run. The **[[application-builder|application builder]]** does it in steps: the **Angular compiler** turns each template into JavaScript ([[aot-compilation|AOT]]), TypeScript types are removed, **[[esbuild|esbuild]]** [[bundle|bundles]] everything that is imported, **[[tree-shaking|tree shaking]]** drops code nobody uses, a [[chunk|chunk]] optimizer merges small lazy files, and **minification** shrinks the result. Styles are bundled too, and the critical CSS is put inline in the HTML. With [[ssr|SSR]] set up, it also prerenders pages. Production builds set `ngDevMode` to `false`, which removes every development-only check.

## Example

```ts
// what you write
@Component({
  selector: 'app-badge',
  template: `<p>{{ label() }}</p>`,
})
export class Badge {
  readonly label = input<string>('');
}

// roughly what the browser gets (production, before minification)
class Badge {
  label = input('');
  static ɵcmp = ɵɵdefineComponent({ type: Badge, decls: 2, vars: 1, template: … });
}
```

## Key points

- **Measured in the demo:** the demo follows one [[component|component]], `PriceTag`, from its source file to the code this page downloaded.

  | Measured                            | Development build                     | Production build                    |
  | ----------------------------------- | ------------------------------------- | ----------------------------------- |
  | The source file                     | 26 lines, decorator, types, comments  | the same                            |
  | The compiled component              | `static ɵcmp`, template is a function | the same, no decorator, no types    |
  | Lines in its chunk                  | 415                                   | 3                                   |
  | `PriceTag.name` at runtime          | `"_PriceTag"`                         | `"o"` (renamed by the minifier)     |
  | An exported function nobody imports | left out                              | left out                            |
  | Development mode (`isDevMode()`)    | `true`, `ngDevMode` is an object      | `false`, `ngDevMode` is `undefined` |
  | Critical CSS inline in the HTML     | no                                    | yes, the full file loads later      |

- **Decorators disappear.** `@Component` is read at build time and replaced by a static `ɵcmp` definition. The browser never sees the [[decorator|decorator]] or your types.
- **Tree shaking works on exports too:** a function that is exported but never imported is not in any file. This is why Angular APIs are plain functions you import.
- **Never depend on class names at runtime** (`constructor.name`): the minifier renames them. Use an explicit string instead.
- `ng build` defaults to the `production` configuration; `ng serve` uses `development`. Choose with `--configuration`.
- In production the global styles load with `media="print"` and switch to `all` once loaded: the inline critical CSS paints the first screen without waiting for the file.
- **Interview angle:** "What does `ng build` do?" Compile templates (AOT), strip types, bundle, tree-shake, split chunks, minify, hash file names, inline critical CSS, prerender.

## Say it like this

"When I run ng build, the Angular compiler first turns every template into JavaScript, so decorators and types disappear. Then esbuild bundles the files, tree shaking removes code nobody imports, small lazy chunks are merged, and the minifier shrinks names and spaces. The styles get critical CSS inlined in the HTML. In the demo, the same component was 415 lines in the development chunk and 3 lines in production, its class name became just 'o', and an unused exported function was gone."
