## Definition

An **injection context** is the moment when Angular is creating something and `inject()` works: a **field initializer** or the **constructor**. `effect()` needs one, so we create effects in those two places, or pass an `Injector` anywhere else.

## Example

```ts
// ✅ Field initializer: cleanest, most modern
export class Cart {
  count = signal(0);
  private logEffect = effect(() => console.log('Count is:', this.count()));
}

// ✅ Constructor: also correct
export class Cart {
  count = signal(0);
  constructor() {
    effect(() => console.log('Count is:', this.count()));
  }
}

// ⚠️ ngOnInit or a click handler: needs the injector passed in
export class Cart implements OnInit {
  count = signal(0);
  private injector = inject(Injector);

  ngOnInit() {
    effect(() => console.log(this.count()), { injector: this.injector });
  }
}
```

Without the injector, Angular 22 throws **NG0203**: _effect() can only be used within an injection context such as a constructor, a factory function, a field initializer, or a function used with `runInInjectionContext`_.

## Cleanup and leaks

- Created the normal way, an effect is tied to the [[component|component]]'s `DestroyRef`. When the component is destroyed, the effect is destroyed too. **No leak.**
- Calling `effect()` outside an injection context doesn't leak, it **throws NG0203**.
- The real leak: passing an injector that **lives longer** than the component (like the root or environment injector), or `manualCleanup: true`. The effect keeps running after the component is gone.
- **Fix:** use the component's own injector, or keep the `EffectRef` it returns and call `.destroy()` yourself.

The same rule applies to `inject()`, `toSignal()` and `takeUntilDestroyed()`.

## Say it like this

**Q: Why does effect() need an injection context?**

"effect() must be created where inject() works: in the constructor or a field initializer. There it is tied to the component and destroyed with it. Called later, like in ngOnInit or a click handler, it throws NG0203, so I pass the injector explicitly. On a longer-lived injector, I must destroy it myself."
