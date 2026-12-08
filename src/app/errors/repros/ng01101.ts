import { FormControl, Validators } from '@angular/forms';
import { ReproPair } from './repro';

// validators picked from a config typed any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const rules: Record<string, any> = { username: Validators.required };

export default [
  {
    // BROKEN: a sync validator in asyncValidators
    broken: () => void new FormControl('', { asyncValidators: rules['username'] }),
    // FIXED: in validators
    fixed: () => void new FormControl('', { validators: rules['username'] }),
  },
] satisfies ReproPair[];
