## Definition

In a [[component|component]] test, `TestBed` has two ways to treat [[defer-block|`@defer`]] blocks, set with **`deferBlockBehavior`**. In **`Playthrough`** (the real default) blocks behave like in the app: [[defer-trigger|triggers]] fire and [[chunk|chunks]] load. In **`Manual`** nothing triggers by itself: the test gets the blocks with **`fixture.getDeferBlocks()`** and moves each one with **`block.render(DeferBlockState.X)`**, so every state (placeholder, loading, content, error) can be checked on its own.

## Example

```ts
beforeEach(() => TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual }));

it('shows the shipping estimate', async () => {
  const fixture = TestBed.createComponent(OrderSummary);
  const [block] = await fixture.getDeferBlocks();

  await block.render(DeferBlockState.Loading);
  expect(fixture.nativeElement.textContent).toContain('Estimating shipping');

  await block.render(DeferBlockState.Complete);
  expect(fixture.nativeElement.textContent).toContain('arrives Friday');
});
```

## Key points

- **Measured in the spec** (`order-summary.spec.ts`, Vitest + jsdom, all passing):

  | What                                               | Result                                                                                                                 |
  | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
  | Manual: create, `await whenStable()`               | placeholder (nothing triggers by itself)                                                                               |
  | Manual: `render(Loading)`, then `render(Complete)` | loading, then content                                                                                                  |
  | Manual: `render(Complete)`, then `render(Loading)` | still **content**: states only move forward                                                                            |
  | Manual: `render(Error)`                            | the `@error` block                                                                                                     |
  | `render(Error)` on a block with no `@error`        | throws "Tried to render this defer block in the \`Error\` state, but there was no @error block defined in a template." |
  | No setting, `on immediate`: `await whenStable()`   | **content**: the default is Playthrough                                                                                |
  | Playthrough, `on viewport` in jsdom                | prints "IntersectionObserver is not defined" · stays on placeholder · the test still passes                            |

- **Measured in this app** (what `whenStable()` waits for):

  | What                           | Result                                                      |
  | ------------------------------ | ----------------------------------------------------------- |
  | `on immediate`, a 300 ms chunk | after `whenStable()`: **content** · it waited for the chunk |
  | `on timer(1s)`                 | after `whenStable()`: placeholder                           |
  | `on viewport`, off-screen      | after `whenStable()`: placeholder                           |

- **The default is Playthrough,** even though the `TestModuleMetadata` comment in the types says Manual. The code is `DEFER_BLOCK_DEFAULT_BEHAVIOR = DeferBlockBehavior.Playthrough`.
- **`whenStable()` waits for chunk downloads** that have started (Angular tracks them as pending tasks), but not for triggers that haven't fired yet, like a timer or a viewport.
- **Use Manual for unit tests:** it tests each state without timers, real downloads or browser APIs. jsdom has no [[intersection-observer|`IntersectionObserver`]], so `on viewport` can't fire there in Playthrough.
- **`getDeferBlocks()`** returns the top-level blocks of the fixture; a `DeferBlockFixture` also has its own `getDeferBlocks()` for nested blocks.
- Assert on the **text and elements** the user sees, not on which chunk loaded.

## Say it like this

"TestBed treats defer blocks in two modes. Playthrough, which is the real default, runs them like the app: triggers fire and chunks load. Manual leaves every block on its placeholder; I get them with getDeferBlocks and call render with the state I want, like Loading, Complete or Error. In my spec, rendering Loading after Complete changed nothing, because states only move forward, and rendering Error with no error block threw a clear message. In the app, whenStable waited for a chunk download but not for a timer trigger."
