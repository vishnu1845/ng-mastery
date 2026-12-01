import {
  Component,
  computed,
  effect,
  inject,
  Injector,
  linkedSignal,
  runInInjectionContext,
  signal,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { COUNTRIES, Country, SHIPPING, ShippingOption } from './shipping';

/** A selection that the user can change, and that resets when the list it comes from changes. */
@Component({
  imports: [CaseList],
  selector: 'app-linked-signal-demo',
  styleUrl: './linked-signal-demo.scss',
  templateUrl: './linked-signal-demo.html',
})
export default class LinkedSignalDemo {
  private readonly injector = inject(Injector);
  protected readonly countries = COUNTRIES;

  // SOURCE
  protected readonly country = signal<Country>('India');
  protected readonly options = computed(() => SHIPPING[this.country()]);

  // 1. SHORT FORM: resets to the first option whenever options() changes
  protected readonly reset = linkedSignal(() => this.options()[0]);

  // 2. LONG FORM: keeps the user's choice if the new list still has it
  protected readonly kept = linkedSignal<ShippingOption[], ShippingOption>({
    source: this.options,
    computation: (options, previous) =>
      options.find((option) => option.id === previous?.value.id) ?? options[0],
  });

  protected readonly cases: Case[] = [
    {
      code: 'const selected = computed(() => options()[0]);\nselected.set(express)',
      run: () => {
        const selected = computed(() => this.options()[0]);
        const set = (selected as unknown as { set?: unknown }).set;
        return `selected.set is ${typeof set}: a computed is read-only (TS2339 at compile time)`;
      },
    },
    {
      code: "// the old way: a signal kept in sync by an effect\neffect(() => selected.set(options()[0]));\ncountry.set('Japan'); selected()",
      run: () =>
        this.compare((country, options) => {
          const selected = signal(options()[0]);
          effect(() => selected.set(options()[0]));
          return selected;
        }),
    },
    {
      code: "const selected = linkedSignal(() => options()[0]);\ncountry.set('Japan'); selected()",
      run: () => this.compare((country, options) => linkedSignal(() => options()[0])),
    },
  ];

  /** Changes the country, then reads the selection at once and again after Angular has run effects. */
  private async compare(
    make: (
      country: ReturnType<typeof signal<Country>>,
      options: () => ShippingOption[],
    ) => () => ShippingOption,
  ): Promise<string> {
    const country = signal<Country>('India');
    const options = computed(() => SHIPPING[country()]);
    const selected = runInInjectionContext(this.injector, () => make(country, options));
    selected(); // read once, like a template would
    await new Promise((resolve) => setTimeout(resolve, 50));

    country.set('Japan');
    const atOnce = selected().label;
    await new Promise((resolve) => setTimeout(resolve, 50));
    return `right after set: "${atOnce}", 50 ms later: "${selected().label}"`;
  }
}
