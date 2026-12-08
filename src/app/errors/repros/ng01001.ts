import { FormControl, FormGroup } from '@angular/forms';
import { ReproPair } from './repro';

const form = () => new FormGroup({ name: new FormControl(''), email: new FormControl('') });
const server = { id: 7, name: 'Ravi', email: 'ravi@goa.in' };

export default [
  {
    broken: () => form().setValue(server as never), // BROKEN: an extra key
    fixed: () => form().patchValue(server as never), // FIXED: patchValue ignores it
  },
] satisfies ReproPair[];
