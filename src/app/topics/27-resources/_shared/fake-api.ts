export interface Person {
  id: number;
  name: string;
  city: string;
}

export const PEOPLE: Person[] = [
  { id: 1, name: 'Asha', city: 'Pune' },
  { id: 2, name: 'Ravi', city: 'Goa' },
  { id: 3, name: 'Meera', city: 'Delhi' },
];

/** Waits, like a network call. Rejects with an AbortError when the signal is aborted. */
export function wait(ms: number, abortSignal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    abortSignal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

/** A promise-based "API": person 4 does not exist. */
export async function fetchPerson(
  id: number,
  abortSignal?: AbortSignal,
  ms = 600,
): Promise<Person> {
  await wait(ms, abortSignal);
  const person = PEOPLE.find((p) => p.id === id);
  if (!person) throw new Error(`Person ${id} not found`);
  return { ...person };
}
