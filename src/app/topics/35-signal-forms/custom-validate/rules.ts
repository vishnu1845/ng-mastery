import { schema, SchemaPath, SchemaPathTree, validate, validateTree } from '@angular/forms/signals';

// A CUSTOM RULE: validate() returns an error ({ kind, message }) or nothing
export function noSpaces(path: SchemaPath<string>): void {
  validate(path, ({ value }) =>
    /\s/.test(value()) ? { kind: 'noSpaces', message: 'Use no spaces.' } : undefined,
  );
}

// A RULE WITH SETTINGS: just a function with more parameters
export function notOneOf(path: SchemaPath<string>, names: string[]): void {
  validate(path, ({ value }) =>
    names.includes(value().toLowerCase())
      ? { kind: 'reserved', message: `"${value()}" is reserved.` }
      : undefined,
  );
}

export interface Passwords {
  password: string;
  confirm: string;
}

// CROSS-FIELD, VERSION 1: validate the confirm field, reading its sibling with valueOf()
export function confirmMatches(path: SchemaPathTree<Passwords>): void {
  validate(path.confirm, ({ value, valueOf }) =>
    value() && value() !== valueOf(path.password)
      ? { kind: 'mismatch', message: "The passwords don't match." }
      : undefined,
  );
}

export interface Trip {
  from: string;
  to: string;
}

// CROSS-FIELD, VERSION 2: validateTree on the parent, aiming the error at a child field
export function dateRange(path: SchemaPathTree<Trip>): void {
  validateTree(path, ({ value, fieldTreeOf }) => {
    const { from, to } = value();
    if (!from || !to || to >= from) return undefined;
    return {
      kind: 'dateRange',
      message: 'Return before departure.',
      fieldTree: fieldTreeOf(path.to),
    };
  });
}

// A REUSABLE SCHEMA: a set of rules for one shape, applied with apply()
export const usernameRules = schema<string>((path) => {
  noSpaces(path);
  notOneOf(path, ['admin', 'root']);
});
