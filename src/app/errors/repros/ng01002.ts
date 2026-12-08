import { FormControl, FormGroup } from '@angular/forms';
import { ReproPair } from './repro';

const form = () => new FormGroup({ name: new FormControl(''), email: new FormControl('') });

export default [
  {
    broken: () => form().setValue({ name: 'Goku' } as never), // BROKEN: email missing
    fixed: () => form().patchValue({ name: 'Goku' }), // FIXED: patchValue takes a subset
  },
] satisfies ReproPair[];
