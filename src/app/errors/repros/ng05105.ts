import { animate, style, transition, trigger } from '@angular/animations';
import { Component, createEnvironmentInjector } from '@angular/core';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { mount, ReproPair } from './repro';

const fadeIn = trigger('fadeIn', [
  transition(':enter', [style({ opacity: 0 }), animate('300ms', style({ opacity: 1 }))]),
]);

// BROKEN: [@fadeIn] in a template, but the app has no animation providers
@Component({
  selector: 'app-badge',
  animations: [fadeIn],
  template: '<span [@fadeIn]="state">New</span>',
})
class Badge {
  state = 'in';
}

export default [
  {
    broken: (env) => {
      const ref = mount(Badge, env);
      try {
        ref.changeDetectorRef.detectChanges(); // throws while binding [@fadeIn]
      } finally {
        ref.destroy();
      }
    },
    fixed: (env) => {
      // FIXED: animation providers in the injector the component uses (in an app: app.config.ts)
      const withAnimations = createEnvironmentInjector([provideNoopAnimations()], env);
      const ref = mount(Badge, withAnimations);
      ref.changeDetectorRef.detectChanges();
      ref.destroy();
      withAnimations.destroy();
    },
  },
] satisfies ReproPair[];
