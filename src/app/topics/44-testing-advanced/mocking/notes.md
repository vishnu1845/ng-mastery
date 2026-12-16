## Definition

A [[unit-test|unit test]] should not call real servers, payment systems or analytics. You replace those dependencies with **[[test-double|test doubles]]**: a **stub** returns canned answers, a **spy** records calls, a **mock** combines both. In Angular tests you plug them in through [[testbed|TestBed]] **[[provider|providers]]** (`useValue` for an object, `useClass` for a fake class) and build them with [[vitest|Vitest]]'s `vi.fn()` and `vi.spyOn()`.

## Example

```ts
const payments = { charge: vi.fn() };

beforeEach(() => {
  payments.charge.mockReset();
  TestBed.configureTestingModule({ providers: [{ provide: PaymentApi, useValue: payments }] });
});

it('reports a failed payment', async () => {
  payments.charge.mockRejectedValue(new Error('Card declined'));
  const track = vi.spyOn(TestBed.inject(Analytics), 'track');

  expect(await TestBed.inject(Checkout).pay(1960)).toBe('failed: Card declined');
  expect(track).toHaveBeenCalledWith('checkout:error');
});
```

## Key points

- **Measured in the demo:**

  | Measured                                                                 | Result                                                               |
  | ------------------------------------------------------------------------ | -------------------------------------------------------------------- |
  | `useValue: { charge: vi.fn().mockResolvedValue('paid') }`                | `paid`, `charge` called once with 1960, analytics `checkout:paid`    |
  | `mockRejectedValue(new Error('Card declined'))` + `vi.spyOn(…, 'track')` | `failed: Card declined`, track called once with `"checkout:error"`   |
  | `vi.spyOn(analytics, 'track')` with and without `mockImplementation`     | the real `track()` ran (1 event); mocked, it stayed at 1             |
  | `mockResolvedValueOnce('declined').mockResolvedValueOnce('paid')…`       | `declined → paid → paid again`                                       |
  | `useClass: FakePaymentApi`                                               | 1960 yen paid, 9000 yen declined; the instance is a `FakePaymentApi` |

- **Fake the edges, not the unit.** Replace `PaymentApi` (network) and keep `Checkout` (your logic) real.
- **`vi.spyOn` calls the real method** unless you add `mockImplementation` or `mockReturnValue`. That is the opposite of [[jasmine|Jasmine]]'s `spyOn`.
- `mockResolvedValue` / `mockRejectedValue` fake async results; the `…Once` versions answer one call each, in order, then fall back to the default.
- **Reset between tests:** `mockReset()` in `beforeEach`, or `restoreMocks: true` in the Vitest config. A fake that keeps old calls makes `toHaveBeenCalledTimes` lie.
- `useClass` is good when the fake has logic; `useValue` with `vi.fn()` is shortest. `TestBed.overrideComponent(…, { set: { providers } })` replaces providers declared on a [[component|component]].
- Too many mocks is a smell: a test that only checks mocks talking to mocks proves little.

## Say it like this

**Q: How do you mock dependencies in Angular tests?**

"I fake the edges of the unit, like an API or payment service, and keep my own logic real. I plug fakes in through TestBed providers, with useValue and vi.fn or useClass with a fake class, and I spy on real services with vi.spyOn. That lets me test both success and failure paths easily."
