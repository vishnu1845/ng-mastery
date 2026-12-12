## Definition

**Lazy-loading a [[component|component]]** means its code is downloaded only when it is needed. **`await import('./heavy-chart')`** downloads the file and returns the class, and then `NgComponentOutlet` or `createComponent()` renders it.

## Example

```ts
export class Report {
  protected readonly chart = signal<Type<unknown> | null>(null);

  async loadChart() {
    const { HeavyChart } = await import('./heavy-chart'); // downloaded now
    this.chart.set(HeavyChart);
  }
}
```

<!-- prettier-ignore -->
```html
@if (chart(); as chart) {
  <ng-container *ngComponentOutlet="chart; inputs: { values: views }" />
}
```

## Key points

- **Measured in the demo:** the first "Load the chart" downloaded one new JavaScript chunk, listed with its size. The second load downloaded **nothing**: the browser keeps a module once it has it.
- **The build makes the chunk.** A file reached only through `import()` gets its own chunk. If any other file imports it normally, it goes back into that file's [[bundle|bundle]] and nothing is lazy. `import type` is fine, because it disappears in the build.
- **`import()` can fail** on a bad connection, so real code wraps it in `try` / `catch` and shows a retry.
- **`@defer` is the [[template|template]] way** to do the same, when the template already knows the component (see the [[lazy-loading|lazy loading]] and Deferrable Views topics). `import()` is for when the **code** decides, for example from a plugin list or a CMS config.
- Routes do it with `loadComponent` (see the Lazy Loading topic).

## Say it like this

"To lazy-load a component, I use a dynamic import: await import of the file gives me the class, and I render it with NgComponentOutlet or createComponent. The build puts that file in its own chunk, so the browser downloads it only when the code asks for it, and only once. It only works if nothing else imports the file statically. When the template already knows which component it needs, @defer does the same job more simply. I use import when the code decides, like from a configuration."
