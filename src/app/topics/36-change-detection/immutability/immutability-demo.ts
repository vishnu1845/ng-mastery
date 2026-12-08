import {
  ApplicationRef,
  Component,
  computed,
  EnvironmentInjector,
  inject,
  signal,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { ListOwner, NinjaCard, SignalList } from './lists';

/** Mutating vs replacing, with an input and with a signal, measured. */
@Component({
  imports: [CaseList, ListOwner, SignalList],
  selector: 'app-immutability-demo',
  styleUrl: '../_shared/cd-lesson.scss',
  templateUrl: './immutability-demo.html',
})
export default class ImmutabilityDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly appRef = inject(ApplicationRef);

  /** The input list after the parent changes its array and refreshes. */
  private input(act: (owner: ListOwner) => void): Promise<string> {
    return measure(ListOwner, this.env, async (box) => {
      await box.settle();
      act(box.instance);
      box.ref.changeDetectorRef.detectChanges();
      const screen = box.host.querySelector('[data-testid="input-list"] .line')!.textContent;
      return `parent has ${box.instance.names.length} · child shows "${screen}"`;
    });
  }

  /** A signal-based component in this app: change it, wait until stable, read the screen. */
  private live<T>(type: new () => T, act: (instance: T) => string, id: string): Promise<string> {
    return measure(
      type,
      this.env,
      async (box) => {
        await this.appRef.whenStable();
        const extra = act(box.instance);
        await this.appRef.whenStable();
        const screen = box.host.querySelector(`[data-testid="${id}"]`)!.textContent!.trim();
        return `${extra}screen "${screen}"`;
      },
      { attach: true },
    );
  }

  protected readonly cases: Case[] = [
    {
      code: "Input: this.names.push('Sasuke'), refresh the parent",
      run: () => this.input((owner) => owner.mutate('Sasuke')),
    },
    {
      code: "Input: this.names = [...this.names, 'Sasuke'], refresh the parent",
      run: () => this.input((owner) => owner.replace('Sasuke')),
    },
    {
      code: 'Signal: names.update(list => { list.push(x); return list; })',
      run: () =>
        this.live(
          SignalList,
          (list) => {
            const before = list.names();
            list.mutate('Sasuke');
            return `same array ${before === list.names()} · count() ${list.count()} · `;
          },
          'signal-list',
        ),
    },
    {
      code: 'Signal: names.update(list => [...list, x])',
      run: () =>
        this.live(
          SignalList,
          (list) => {
            list.replace('Sasuke');
            return `count() ${list.count()} · `;
          },
          'signal-list',
        ),
    },
    {
      code: "Nested: ninja().address.city = 'Suna'; ninja.set(ninja())",
      run: () =>
        this.live(
          NinjaCard,
          (card) => {
            card.ninja().address.city = 'Suna';
            card.ninja.set(card.ninja());
            return '';
          },
          'ninja',
        ),
    },
    {
      code: "Nested: ninja.update(n => ({ ...n, address: { ...n.address, city: 'Suna' } }))",
      run: () =>
        this.live(
          NinjaCard,
          (card) => {
            const before = card.ninja();
            card.ninja.update((ninja) => ({
              ...ninja,
              address: { ...ninja.address, city: 'Suna' },
            }));
            return `old object still "${before.address.city}" · `;
          },
          'ninja',
        ),
    },
    {
      code: 'Mutate and return the same array: a default signal vs signal(list, { equal: () => false })',
      run: () => {
        const counts = [signal(['Naruto']), signal(['Naruto'], { equal: () => false })].map(
          (names) => {
            const count = computed(() => names().length);
            count();
            names.update((list) => {
              list.push('Sasuke');
              return list;
            });
            return count();
          },
        );
        return `default: count() ${counts[0]} · equal: () => false: count() ${counts[1]}`;
      },
    },
  ];
}
