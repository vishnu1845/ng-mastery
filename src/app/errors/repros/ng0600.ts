import { Component, computed, OnInit, signal } from '@angular/core';
import { render, ReproPair } from './repro';

// CASE 1, BROKEN: a computed that also sets a signal
function computedThatWrites(): void {
  const items = signal([499, 1299]);
  const lastTotal = signal(0);
  const total = computed(() => {
    const sum = items().reduce((acc, price) => acc + price, 0);
    lastTotal.set(sum);
    return sum;
  });
  total();
}

// CASE 1, FIXED: the computed only reads
function pureComputed(): void {
  const items = signal([499, 1299]);
  const total = computed(() => items().reduce((acc, price) => acc + price, 0));
  total();
}

// CASE 2, BROKEN: a template calls a method that writes a signal
@Component({ selector: 'app-counter', template: '<p>{{ label() }}</p>' })
class Counter {
  readonly views = signal(0);

  label(): string {
    this.views.update((views) => views + 1);
    return 'Viewed ' + this.views() + ' times';
  }
}

// CASE 2, FIXED: the template reads a computed; the write happens once, outside rendering
@Component({ selector: 'app-counter-fixed', template: '<p>{{ label() }}</p>' })
class CounterFixed implements OnInit {
  readonly views = signal(0);
  readonly label = computed(() => 'Viewed ' + this.views() + ' times');

  ngOnInit(): void {
    this.views.update((views) => views + 1);
  }
}

export default [
  { broken: computedThatWrites, fixed: pureComputed },
  { broken: (env) => render(Counter, env), fixed: (env) => render(CounterFixed, env) },
] satisfies ReproPair[];
