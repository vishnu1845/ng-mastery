import { DatePipe, registerLocaleData } from '@angular/common';
import localeIt from '@angular/common/locales/it';
import { Component, EnvironmentInjector, Type } from '@angular/core';
import { mount, ReproPair } from './repro';

// BROKEN 1: a date for the 'it' locale, whose data was never registered
@Component({
  selector: 'app-order-date',
  imports: [DatePipe],
  template: `{{ orderedAt | date: 'short' : undefined : 'it' }}`,
})
class OrderDate {
  orderedAt = new Date(2026, 2, 15);
}

// BROKEN 2: a string the date pipe can't read as a date
@Component({
  selector: 'app-pickup',
  imports: [DatePipe],
  template: `{{ pickup | date }}`,
})
class Pickup {
  pickup = 'next Friday';
}

/** Mounts, renders once (where the pipe throws), and always cleans up. */
function render<T>(type: Type<T>, env: EnvironmentInjector, change?: (instance: T) => void) {
  const ref = mount(type, env);
  try {
    change?.(ref.instance);
    ref.changeDetectorRef.detectChanges();
  } finally {
    ref.destroy();
  }
}

export default [
  {
    broken: (env) => render(OrderDate, env),
    fixed: (env) => {
      // FIXED: register the data once, before anything formats for that locale
      registerLocaleData(localeIt);
      render(OrderDate, env);
    },
  },
  {
    broken: (env) => render(Pickup, env),
    // FIXED: an ISO 8601 string (or a Date) instead of words
    fixed: (env) => render(Pickup, env, (pickup) => (pickup.pickup = '2026-03-20')),
  },
] satisfies ReproPair[];
