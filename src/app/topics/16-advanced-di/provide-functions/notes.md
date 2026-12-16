## Definition

A **`provideX()` function** packs everything a feature needs (config, [[service|services]], initializers) into **one call that returns `EnvironmentProviders`**, built with **`makeEnvironmentProviders()`**. It is how modern Angular configures features (`provideRouter()`, `provideHttpClient()`), and it replaces the [[ngmodule|NgModule]] pattern **`forRoot()` / `forChild()`**.

## Example

```ts
export function provideToasts(config: Partial<ToastConfig> = {}): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: TOAST_CONFIG, useValue: { ...DEFAULTS, ...config } },
    ToastService,
  ]);
}

// app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [provideToasts({ position: 'top', duration: 4000 })],
};
```

```ts
// 🕰 The NgModule way: the same idea, wrapped in a module
@NgModule({})
export class ToastModule {
  static forRoot(config: Partial<ToastConfig>): ModuleWithProviders<ToastModule> {
    return {
      ngModule: ToastModule,
      providers: [{ provide: TOAST_CONFIG, useValue: { ...DEFAULTS, ...config } }, ToastService],
    };
  }
}
// AppModule: imports: [ToastModule.forRoot({ position: 'top' })]
```

## Key points

- **Measured in the demo:** the same `ToastScreen` [[component|component]], under two [[environment-injector|environment injectors]] set up with `provideToasts()` and `provideToasts({ position: 'top', duration: 4000, label: 'Admin' })`, showed "App: bottom, 2000 ms" and "Admin: top, 4000 ms". After 2.5 seconds only the Admin toast was still on screen.
- **Environment-only on purpose:** `EnvironmentProviders` can't go into a component's `providers`. The build fails with **[TS2322](/errors/ts2322)** "Type 'EnvironmentProviders' is not assignable to type 'Provider'". Router, HTTP and animations setup belong to the app or a route, never to one component.
- **`forRoot` vs `forChild`:** `forRoot()` registered the [[singleton|singleton]] services once, in AppModule; `forChild()` gave feature modules the same declarations without a second copy of those services. `provideRouter()` in `app.config.ts` and `loadChildren` routes now cover both.
- **Good provideX() habits:** name it `provideSomething`, take a typed partial config, merge it with defaults, and expose an [[injection-token|`InjectionToken`]] for the config so tests can override it.

## Say it like this

**Q: How do you write a provideX function like provideRouter?**

"I write a function that takes a config and returns makeEnvironmentProviders with the config token and the services, so the app adds one line in app.config. It replaces the NgModule forRoot pattern. Its type, EnvironmentProviders, means it can only go into the app or a route, never into a component."
