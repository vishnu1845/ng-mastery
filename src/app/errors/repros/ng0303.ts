import { Badge } from './badge';
import { mount, ReproPair } from './repro';

export default [
  {
    // BROKEN: Badge has no 'title' input
    broken: (env) => {
      const ref = mount(Badge, env);
      ref.setInput('title', 'New');
      ref.destroy();
    },
    // FIXED: the real input name
    fixed: (env) => {
      const ref = mount(Badge, env);
      ref.setInput('label', 'New');
      ref.destroy();
    },
  },
] satisfies ReproPair[];
