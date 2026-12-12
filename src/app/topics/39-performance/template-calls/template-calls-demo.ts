import { Component, EnvironmentInjector, inject, Type } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import {
  callStats,
  CartTotal,
  ImpureList,
  PriceList,
  PriceShelf,
  PRODUCTS,
  resetCallStats,
} from './price-list';

/** Anything with a `likes` signal: the change that has nothing to do with prices. */
interface WithLikes {
  likes: { update(fn: (n: number) => number): void };
}

/** Template calls, measured: method vs pure pipe vs computed(), and what OnPush saves. */
@Component({
  imports: [CaseList, PriceList],
  selector: 'app-template-calls-demo',
  styleUrl: '../_shared/perf-lesson.scss',
  templateUrl: './template-calls-demo.html',
})
export default class TemplateCallsDemo {
  private readonly env = inject(EnvironmentInjector);

  /** Renders once, then runs 10 passes where only `likes` changes. */
  private tenPasses<T extends WithLikes>(type: Type<T>, setup?: (instance: T) => void) {
    return measure(type, this.env, ({ ref, instance }) => {
      setup?.(instance);
      ref.changeDetectorRef.detectChanges();
      resetCallStats();
      for (let i = 0; i < 10; i++) {
        instance.likes.update((likes) => likes + 1);
        ref.changeDetectorRef.detectChanges();
      }
      return { ...callStats };
    });
  }

  protected readonly cases: Case[] = [
    {
      code: '5 products · 10 passes where only likes changed: method vs pure pipe vs computed()',
      run: async () => {
        const calls = await this.tenPasses(PriceList);
        return `method: ${calls.method} calls · pure pipe: ${calls.pipe} · computed(): ${calls.computed}`;
      },
    },
    {
      code: 'The same 10 passes with an impure pipe (pure: false)',
      run: async () => `impure pipe: ${(await this.tenPasses(ImpureList)).impure} calls`,
    },
    {
      code: 'Method calls inside an OnPush child (inputs unchanged) · 10 passes of the parent',
      run: async () => `method: ${(await this.tenPasses(PriceShelf)).method} calls`,
    },
    {
      code: 'The same child with ChangeDetectionStrategy.Eager',
      run: async () =>
        `method: ${(await this.tenPasses(PriceShelf, (shelf) => shelf.eager.set(true))).method} calls`,
    },
    {
      code: 'cart | total (a pure pipe): cart().push(Monitor), then cart.set([...cart, Monitor])',
      run: () =>
        measure(CartTotal, this.env, ({ ref, instance, host }) => {
          const total = () => host.textContent!.match(/\$[\d.]+/)![0];
          const before = total();
          instance.cart().push(PRODUCTS[2]); // same array: the pipe does not run again
          instance.likes.update((likes) => likes + 1); // so the view is checked
          ref.changeDetectorRef.detectChanges();
          const afterPush = total();
          instance.cart.set([...instance.cart(), PRODUCTS[3]]);
          ref.changeDetectorRef.detectChanges();
          return `before ${before} · after push() ${afterPush} (stale) · after set() ${total()}`;
        }),
    },
  ];
}
