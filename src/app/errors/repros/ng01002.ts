import { FormControl, FormGroup } from '@angular/forms';
import { ReproPair } from './repro';

const form = () => new FormGroup({ name: new FormControl(''), email: new FormControl('') });

export default [
  {
    broken: () => form().setValue({ name: 'Ravi' } as never), // BROKEN: email missing
    fixed: () => form().patchValue({ name: 'Ravi' }), // FIXED: patchValue takes a subset
  },
] satisfies ReproPair[];
