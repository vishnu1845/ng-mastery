## Definition

A **[[pipe|pipe]]** is a class with a `transform()` method, so the simplest test is `new YenPipe().transform(1234)`. Pipes that use `inject()` need `TestBed.runInInjectionContext(() => new MyPipe())`. A **[[directive|directive]]** has no [[template|template]] of its own, so you test it through a small **host [[component|component]]** that puts the directive on real elements, then find them with **`By.directive(Highlight)`** and check what the directive changed.

## Example

```ts
@Component({
  imports: [Highlight],
  template: `<p appHighlight="gold">Ramen</p>
    <p appHighlight>Gyoza</p>
    <p>Tea</p>`,
})
class Host {}

it('paints only its hosts', async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const painted = fixture.debugElement.queryAll(By.directive(Highlight));

  expect(painted.map((p) => p.nativeElement.style.backgroundColor)).toEqual(['gold', 'yellow']);
});
```

## Key points

- **Measured in the demo:**

  | Measured                                               | Result                                                    |
  | ------------------------------------------------------ | --------------------------------------------------------- |
  | `new YenPipe().transform(1234.4)` · `(980)` · `(null)` | `¥1,234` · `¥980` · `—`                                   |
  | The pipe in a host template                            | `"¥1,234"` · `"—"` · `"Tea"`                              |
  | `queryAll(By.directive(Highlight))` on 3 paragraphs    | 2 of 3, backgrounds `gold, yellow`                        |
  | The host changes `[appHighlight]` to `'tomato'`        | background `tomato`; the directive's input reads `tomato` |

- **Pure pipes are pure functions:** test the edge cases directly (null, 0, negative, rounding) with `new`. Add one template test to check the pipe is wired up.
- **`By.directive()` finds only elements that really have the directive**, so it also proves the selector matches (the third paragraph had none).
- Read the directive's own state with `debugElement.injector.get(Highlight)`.
- Change the host's [[signal|signals]] and `await fixture.whenStable()` to test how the directive reacts to new input values.
- Structural directives and [[attribute-directive|attribute directives]] with `HostListener` / `host: { '(click)': … }` are tested the same way: through a host and real [[dom|DOM]] events.

## Say it like this

"A pipe is just a class with transform, so I test its edge cases with new: null, rounding, big numbers. A directive needs a home, so I write a tiny host component that puts it on real elements and find them with By.directive. In the demo, the yen pipe turned 1234.4 into ¥1,234 and null into a dash, By.directive found exactly two of three paragraphs, painted gold and yellow, and when the host changed the input to tomato the background followed after whenStable."
