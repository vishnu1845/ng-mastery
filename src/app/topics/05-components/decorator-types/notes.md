## Definition

A **Decorator** is a **[[typescript|TypeScript]] feature**: a function, written with the **@ symbol**, that adds metadata to a class, property, method or parameter. Angular reads that metadata to know **what the class is** and how to use it, for example `@Component` or `@Pipe`.

## The four types

| Type          | Decorators                                                                   | Purpose                                                                   | Modern replacement                                                 |
| ------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| **Class**     | `@Component`, `@Directive`, `@Pipe`, `@Injectable`, `@NgModule`              | Tell Angular **what the class is**                                        | Stay (`@Service()` is new in v22)                                  |
| **Property**  | `@Input`, `@Output`, `@ViewChild(ren)`, `@ContentChild(ren)`, `@HostBinding` | Data in/out, queries, host bindings                                       | `input()`, `output()`, `viewChild()`, `contentChild()`, `host: {}` |
| **Method**    | `@HostListener`                                                              | Listen to host element events                                             | `host: { '(click)': '...' }`                                       |
| **Parameter** | `@Inject`, `@Optional`, `@Self`, `@SkipSelf`, `@Host`                        | Control [[dependency-injection\|dependency injection]] in the constructor | `inject(Token, { optional: true })`                                |

## Example

```ts
// OLD STYLE
export class Child {
  @Input() title = '';
  @Output() saved = new EventEmitter<string>();
  @HostListener('click') onClick() {}
}

// MODERN STYLE (same purpose)
export class Child {
  title = input('');
  saved = output<string>();
}
```

## Key points

- The demo has the same star rating written **both ways**. The old one uses all four [[decorator|decorator]] types; the new one uses none except `@Component`. Both behave the same, and their events go to the same log.
- `@HostBinding` and `@HostListener` are **not deprecated**, but the Angular style guide prefers the `host` property.

## Say it like this

**Q: What types of decorators does Angular have?**

"There are four types: class decorators like @Component and @Injectable, property decorators like @Input, method decorators like @HostListener, and parameter decorators like @Inject. In modern Angular, most property and parameter decorators are replaced by functions like input(), output(), viewChild() and inject(), which are reactive and work better in zoneless apps."
