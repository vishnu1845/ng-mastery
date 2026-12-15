## Definition

**TestBed** builds a small Angular environment for one test: `TestBed.configureTestingModule()` lists the [[component|components]] to import and the [[provider|providers]] to use (often fakes), and `TestBed.createComponent()` renders a component and returns a **ComponentFixture**. The fixture is your handle on it: `nativeElement` is the [[dom|DOM]], `componentInstance` the class, `componentRef.setInput()` sets inputs, `debugElement.query(By.css(…))` finds elements, and `await fixture.whenStable()` waits until Angular has rendered.

## Example

```ts
beforeEach(() => {
  TestBed.configureTestingModule({
    imports: [RamenCounter],
    providers: [{ provide: RamenPrices, useValue: { perBowl: 1000 } }],
  });
});

it('adds a bowl on click and uses the fake price', async () => {
  const fixture = TestBed.createComponent(RamenCounter);
  await fixture.whenStable();

  fixture.debugElement.query(By.css('button')).nativeElement.click();
  await fixture.whenStable();

  expect(fixture.nativeElement.querySelector('.total').textContent).toBe('Total: 1000 yen');
});
```

## Key points

- **Measured in the demo** (the real TestBed, started in your browser for each test and reset after it):

  | Measured                                                          | Result                                                                                                                                                                    |
  | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `createComponent()`, read before any render                       | `"Add a bowl"`: only static text, the bindings are empty                                                                                                                  |
  | The TestBed bundle, downloaded on the first click                 | about 1.8 MB: its own copy of Angular, TestBed and the compiler, built apart from the app like `ng test` builds it (not mangled, so error messages keep real class names) |
  | `setInput('customer', 'Goku')`: right away / after `whenStable()` | `"Naruto's order"` / `"Goku's order"`                                                                                                                                     |
  | `triggerEventHandler('click')` twice + `whenStable()`             | `"Bowls: 2"`; `query(By.css('h4'))` finds `<h4>`, `queryAll(By.css('p'))` finds 2                                                                                         |
  | A fake `RamenPrices` with `useValue`                              | `"Total: 1000 yen"`, while the real price on the page is 980                                                                                                              |
  | `TestBed.inject(RamenPrices)`                                     | the same object the component got, not the page's one                                                                                                                     |
  | Two tests in a row                                                | the first ends at `"Bowls: 2"`, the second starts at `"Bowls: 0"`                                                                                                         |

- **Standalone components go in `imports`**, not `declarations`. Their own imports come with them.
- **Replace real [[service|services]] with fakes** through `providers`: `useValue`, `useClass` or `useFactory`. `TestBed.overrideComponent()` replaces providers or imports declared on the component itself.
- **`TestBed.inject(Token)`** reads from the test's [[injector|injector]]: use it to get the fake and check what it was called with.
- **Inputs:** `fixture.componentRef.setInput('name', value)` works for [[signal|signal]] inputs too. Don't assign `componentInstance.name = …`: signal inputs are read-only.
- **`nativeElement` vs `debugElement`:** the first is the plain DOM element; the second is Angular's wrapper with `query`, `queryAll`, `triggerEventHandler` and `injector`.
- TestBed resets between tests (`teardown: { destroyAfterEach: true }` is the default), so no state leaks from one test into the next.
- TestBed compiles its test module at runtime, which is why tests need the [[jit-compilation|JIT]] compiler. `ng test` builds tests as a bundle of their own. This site does the same for its TestBed demos (`scripts/build-testing-lab.mjs`): importing TestBed into the app put 65 kB of JIT code into the bundle every page loads.

## Say it like this

"TestBed builds a tiny Angular app for one test. I import the standalone component, swap real services for fakes in providers, and createComponent gives me a fixture: the DOM, the instance, setInput, and debugElement queries. Then I await whenStable before I read the screen. In the demo, the text right after setInput still said Naruto, and only after whenStable did it say Goku. A fake price of 1000 yen replaced the real 980, and the next test started again from zero bowls."
