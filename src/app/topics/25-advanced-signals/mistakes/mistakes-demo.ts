import {
  Component,
  computed,
  effect,
  inject,
  Injector,
  runInInjectionContext,
  signal,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';

const pause = (ms = 50) => new Promise((resolve) => setTimeout(resolve, ms));

/** Common signal mistakes, each run for real. */
@Component({
  imports: [CaseList],
  selector: 'app-mistakes-demo',
  styleUrl: './mistakes-demo.scss',
  templateUrl: './mistakes-demo.html',
})
export default class MistakesDemo {
  private readonly injector = inject(Injector);

  protected readonly cases: Case[] = [
    {
      code: 'const isAdmin = signal(false);\nif (isAdmin) showAdminMenu();   // ❌ no ()',
      run: () => {
        const isAdmin = signal(false);
        const check: unknown = isAdmin; // the type check is what normally catches it (TS2774)
        return check
          ? 'the admin menu showed: a signal is a function, and functions are truthy'
          : 'hidden';
      },
    },
    {
      code: "items.update((list) => { list.push('Mouse'); return list; });   // ❌ same array\ncount()",
      run: () => {
        const items = signal(['Keyboard']);
        const count = computed(() => items().length);
        void count();
        items.update((list) => {
          list.push('Mouse');
          return list;
        });
        return `count() is still ${count()}, though the array has ${items().length} items: same array, no change seen`;
      },
    },
    {
      code: 'effect(async () => {\n  await save();\n  log(user());   // ❌ read after await\n});\nuser.set(…)',
      run: async () => {
        const user = signal('Naruto');
        let runs = 0;
        const ref = runInInjectionContext(this.injector, () =>
          effect(async () => {
            runs++;
            await pause(10);
            void user();
          }),
        );
        await pause();
        user.set('Goku');
        await pause();
        ref.destroy();
        return `the effect ran ${runs} time: user() after await was not tracked`;
      },
    },
    {
      code: 'total = computed(() => {\n  lastTotal.set(sum);   // ❌ write inside computed\n  return sum;\n});\ntotal()',
      run: () => {
        const items = signal([499, 1299]);
        const lastTotal = signal(0);
        const total = computed(() => {
          const sum = items().reduce((acc, price) => acc + price, 0);
          lastTotal.set(sum);
          return sum;
        });
        return `${total()}`;
      },
    },
    {
      code: 'onClick() {\n  effect(() => console.log(count()));   // ❌ outside the injection context\n}',
      run: () => {
        const count = signal(0);
        effect(() => void count());
        return 'created';
      },
    },
  ];
}
