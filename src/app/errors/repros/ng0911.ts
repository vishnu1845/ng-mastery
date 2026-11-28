import { Component, DestroyRef } from '@angular/core';
import { mount, ReproPair } from './repro';

@Component({ selector: 'app-report', template: '' })
class Report {}

export default [
  {
    // BROKEN: the component is destroyed before the cleanup is registered
    broken: (env) => {
      const ref = mount(Report, env);
      const destroyRef = ref.injector.get(DestroyRef);
      ref.destroy(); // the user left while the request was still loading
      destroyRef.onDestroy(() => undefined);
    },
    // FIXED: register the cleanup first
    fixed: (env) => {
      const ref = mount(Report, env);
      const destroyRef = ref.injector.get(DestroyRef);
      destroyRef.onDestroy(() => undefined);
      ref.destroy();
    },
  },
] satisfies ReproPair[];
