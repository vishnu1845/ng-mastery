import { inputBinding } from '@angular/core';
import { Badge } from './badge';
import { mount, ReproPair } from './repro';

export default [
  {
    // BROKEN: the binding names an input Badge doesn't have. It fails at the first check.
    broken: (env) => {
      const ref = mount(Badge, env, { bindings: [inputBinding('title', () => 'New')] });
      try {
        ref.changeDetectorRef.detectChanges();
      } finally {
        ref.destroy();
      }
    },
    // FIXED: the real input name
    fixed: (env) => {
      const ref = mount(Badge, env, { bindings: [inputBinding('label', () => 'New')] });
      ref.changeDetectorRef.detectChanges();
      ref.destroy();
    },
  },
] satisfies ReproPair[];
