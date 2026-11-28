import { Observable } from 'rxjs';

/** DEMO ONLY: subscribes and writes down everything it receives, as "1, 2, complete". */
export function record<T>(source$: Observable<T>, into: string[]): void {
  source$.subscribe({
    next: (value) => into.push(String(value)),
    error: (error: Error) => into.push(`error(${error.message})`),
    complete: () => into.push('complete'),
  });
}

/** "nothing" for an empty list, otherwise the items joined with commas. */
export function show(items: string[]): string {
  return items.length ? items.join(', ') : 'nothing';
}
