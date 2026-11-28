## Definition

**Service:** a reusable [[typescript|TypeScript]] class that contains **business logic, API calls, or shared state** that we want to use across multiple [[component|components]], keeping components thin and focused on the UI.

**Dependency Injection (DI):** a **design pattern** where a class receives its dependencies from an **external source (Angular's [[injector|injector]])** instead of creating them itself. This reduces coupling, improves testability, and enables reusability.

## Example

```bash
ng g s price-calculator
```

```ts
// price-calculator.ts (what the CLI generates in Angular 22, plus our logic)
@Service()
export class PriceCalculator {
  total(price: number): number {
    return Math.round(price * 1.18);
  }
}
```

```ts
// any component
export class PriceTag {
  protected readonly calculator = inject(PriceCalculator); // asked for, not created
}
```

## Key points

- **Measured in the demo:**

  |                                           | Instances                | Can the app swap it? |
  | ----------------------------------------- | ------------------------ | -------------------- |
  | `new PriceCalculator()` in each component | **2**, one per component | No, it's hard-coded  |
  | `inject(PriceCalculator)`                 | **1**, shared            | Yes                  |

- **Swapping without touching the consumer:** the sale section provides `{ provide: PriceCalculator, useClass: FestivalPriceCalculator }`. The same `PriceTag` code then shows festival prices (₹590 became ₹472). This is what DI buys: tests swap a real API [[service|service]] for a fake the same way.
- **What `ng g s` makes in Angular 22:** `ng g s user-profile` creates `user-profile.ts` with `@Service() export class UserProfile {}`. There is no `.service` suffix and no `@Injectable`. The next lesson covers `@Service()`.
- **What goes in a service:** API calls, business rules (prices, validation), shared state, and wrappers around browser APIs like storage. What stays in the component: what the [[template|template]] shows, and reacting to the user.
- **The three words of DI:** the **injector** creates and keeps instances, a **[[provider|provider]]** tells it how to make one, and the **token** (usually the class) is what you ask for. Topic 16 goes deeper.

## Say it like this

"A service is a reusable class for business logic, API calls or shared state, so components stay thin and only handle the UI. Dependency injection is the pattern where a class receives its dependencies from Angular's injector instead of creating them with new. That gives loose coupling: the component only says what it needs. It makes testing easy, because I can provide a fake service in place of the real one, and the injector manages instances for me, like one shared singleton. In Angular 22, ng g s generates a class with the @Service decorator, and I get it with inject."
