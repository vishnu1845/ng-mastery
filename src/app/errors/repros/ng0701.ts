import { CurrencyPipe, registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { Component } from '@angular/core';
import { mount, ReproPair } from './repro';

// BROKEN: a currency for the 'es' locale, whose data was never registered
@Component({
  selector: 'app-price',
  imports: [CurrencyPipe],
  template: `{{ 9.5 | currency: 'EUR' : 'symbol' : undefined : 'es' }}`,
})
class Price {}

export default [
  {
    broken: (env) => {
      const ref = mount(Price, env);
      try {
        ref.changeDetectorRef.detectChanges(); // throws while formatting
      } finally {
        ref.destroy();
      }
    },
    fixed: (env) => {
      // FIXED: register the data once, before anything formats for that locale
      registerLocaleData(localeEs);
      const ref = mount(Price, env);
      ref.changeDetectorRef.detectChanges();
      ref.destroy();
    },
  },
] satisfies ReproPair[];
