## Definition

**`NgComponentOutlet`** renders a [[component|component]] chosen by a **variable**, straight from the [[template|template]]. When the variable changes, Angular destroys the old component and creates the new one.

## Example

```ts
@Component({
  imports: [NgComponentOutlet],
  template: `<ng-container *ngComponentOutlet="widget(); inputs: widgetInputs()" />`,
})
export class Dashboard {
  protected readonly widget = signal<Type<unknown>>(WeatherWidget);
  protected readonly widgetInputs = signal({ city: 'Tokyo', unit: 'C' });
}
```

## Key points

- **Measured in the demo:** switching Weather → Quote → Weather counted Weather created 2, destroyed 1, and Quote created 1, destroyed 1. A new type always means a new instance.
- **Inputs** come as one object, `inputs: { city: 'Tokyo' }`. Pass a new object when something changes.
- **A removed key resets the input.** Measured: leaving `unit` out set the widget's `unit` back to `undefined`, so it showed `24°?`.
- **No outputs.** The outlet has no way to listen to the created component. Pass a callback as an input, share a [[service|service]], or use `createComponent()` with `outputBinding()`.
- **Other options:** `injector` (a custom injector for the created component), `content` (nodes to project) and `ngModule`. `#outlet="ngComponentOutlet"` gives `outlet.componentInstance`.
- **Outlet or `createComponent()`?** The outlet when one slot shows one component at a time, chosen by state. `createComponent()` when the code adds many, orders them or listens to their outputs.
- It comes from `@angular/common`, so the component imports `NgComponentOutlet`.

## Say it like this

"NgComponentOutlet renders a component from a variable, directly in the template, with its inputs passed as an object. When the variable points to a different class, Angular destroys the old component and creates the new one. It's the simplest choice for a slot that shows one component chosen by state, like a dashboard widget. Its limit is outputs: it can't listen to them, so for that I use createComponent with outputBinding, or a shared service."
