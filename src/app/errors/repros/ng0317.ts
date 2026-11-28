import { inputBinding, signal } from '@angular/core';
import { Badge } from './badge';
import { mount, ReproPair } from './repro';

export default [
  {
    // BROKEN: the binding owns 'label', then setInput() writes it too
    broken: (env) => {
      const label = signal('New');
      const ref = mount(Badge, env, { bindings: [inputBinding('label', label)] });
      try {
        ref.setInput('label', 'Sale');
      } finally {
        ref.destroy();
      }
    },
    // FIXED: change the signal the binding reads
    fixed: (env) => {
      const label = signal('New');
      const ref = mount(Badge, env, { bindings: [inputBinding('label', label)] });
      label.set('Sale');
      ref.changeDetectorRef.detectChanges();
      ref.destroy();
    },
  },
] satisfies ReproPair[];
